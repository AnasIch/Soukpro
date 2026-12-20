import { act, render, renderHook, screen } from '@testing-library/react';
import { useTypewriterSequence } from 'hooks/useTypewriterSequence';
import { Reveal } from './Reveal';
import { SplitHeading } from './SplitHeading';
import { Stagger, StaggerItem } from './Stagger';
import { TypedText } from './TypedText';

// setupTests.js makes every test a reduced-motion user; some tests here
// switch it off to check the animated path.
const withMotion = () =>
  jest.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));

afterEach(() => jest.restoreAllMocks());

describe('Reveal', () => {
  test('is revealed at once with reduced motion, with its stagger variables', () => {
    render(
      <Reveal delay={2} base={120} data-testid="block">
        Bonjour
      </Reveal>
    );
    const block = screen.getByTestId('block');
    expect(block).toHaveAttribute('data-reveal', 'up');
    expect(block).toHaveClass('is-revealed', 'reveal-done');
    expect(block.style.getPropertyValue('--d')).toBe('2');
    expect(block.style.getPropertyValue('--base')).toBe('120ms');
  });

  test('reveals when the observer reports it on screen', async () => {
    withMotion();
    render(<Reveal data-testid="block" scale>Bonjour</Reveal>);
    const block = screen.getByTestId('block');
    expect(block).toHaveAttribute('data-reveal', 'scale');
    await act(() => Promise.resolve());
    expect(block).toHaveClass('is-revealed');
  });
});

test('Stagger numbers its items and caps the delay', () => {
  render(
    <Stagger as="ul" maxSteps={2}>
      {['a', 'b', 'c', 'd'].map((item) => (
        <StaggerItem as="li" key={item}>
          {item}
        </StaggerItem>
      ))}
    </Stagger>
  );
  const delays = screen.getAllByRole('listitem').map((li) => li.style.getPropertyValue('--d'));
  expect(delays).toEqual(['', '1', '2', '2']);
  expect(screen.getByRole('list')).toHaveAttribute('data-reveal-group');
});

describe('SplitHeading', () => {
  test('keeps one accessible name and masks every word', () => {
    const { container } = render(
      <SplitHeading as="h1">
        Commandez en <span className="text-gradient">gros, simplement</span>
      </SplitHeading>
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Commandez en gros, simplement' })).toBeInTheDocument();
    const words = container.querySelectorAll('.split-mask > .split-word');
    expect(Array.from(words, (w) => w.textContent)).toEqual(['Commandez', 'en', 'gros,', 'simplement']);
    expect(Array.from(words, (w) => w.style.getPropertyValue('--w'))).toEqual(['0', '1', '2', '3']);
  });

  test('puts a nested gradient on each word, never on the wrapper', () => {
    const { container } = render(
      <SplitHeading>
        Achetez <span className="text-gradient">en gros</span>
        <br />
        partout
      </SplitHeading>
    );
    const gradientWords = container.querySelectorAll('.split-word.text-gradient');
    expect(Array.from(gradientWords, (w) => w.textContent)).toEqual(['en', 'gros']);
    expect(container.querySelector('[aria-hidden] span.text-gradient:not(.split-word)')).toBeNull();
    expect(container.querySelector('[aria-hidden] br')).toBeInTheDocument();
  });
});

describe('useTypewriterSequence', () => {
  const script = [
    { id: 1, from: 'user', text: 'Bonjour' },
    { id: 2, from: 'assistant', text: 'Salut !' },
  ];

  test('shows the whole conversation at once with reduced motion', () => {
    const { result } = renderHook(() => useTypewriterSequence(script));
    expect(result.current.finished).toBe(true);
    expect(result.current.messages.map((m) => m.shown)).toEqual(['Bonjour', 'Salut !']);
  });

  test('waits, shows the user message, typing dots, then types 2 characters at a time', () => {
    jest.useFakeTimers();
    withMotion();
    const { result } = renderHook(() =>
      useTypewriterSequence(script, { startDelay: 1500, dotsMs: 650, stepChars: 2, stepMs: 14, gapMs: 500 })
    );
    expect(result.current.messages.map((m) => m.status)).toEqual(['pending', 'pending']);

    act(() => jest.advanceTimersByTime(1500));
    expect(result.current.messages[0]).toMatchObject({ status: 'done', shown: 'Bonjour' });

    act(() => jest.advanceTimersByTime(500));
    expect(result.current.messages[1].status).toBe('dots');

    act(() => jest.advanceTimersByTime(650));
    expect(result.current.messages[1]).toMatchObject({ status: 'typing', shown: 'Sa' });

    act(() => jest.advanceTimersByTime(14 * 3 + 500));
    expect(result.current.messages[1]).toMatchObject({ status: 'done', shown: 'Salut !' });
    expect(result.current.finished).toBe(true);
    jest.useRealTimers();
  });
});

test('TypedText reserves the final text with an invisible ghost', () => {
  const { container } = render(<TypedText text="Deux commandes créées" shown="Deux" status="typing" />);
  const [ghost, typed] = container.firstChild.children;
  expect(ghost).toHaveClass('invisible');
  expect(ghost).toHaveTextContent('Deux commandes créées');
  expect(typed).toHaveTextContent(/^Deux$/);
  expect(screen.getByText('Deux commandes créées', { selector: '.sr-only' })).toBeInTheDocument();
});
