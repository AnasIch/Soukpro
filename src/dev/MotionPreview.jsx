// Development-only demo of the motion system (styles/motion.css,
// components/motion). Shown on /design-system. Sample text, not real data.
import { useState } from 'react';
import { CountUp, Gauge, Reveal, RingMeter, SplitHeading, Stagger, StaggerItem, TypedText } from 'components/motion';
import { Button } from 'components/ui';
import { useParallax } from 'hooks/useParallax';
import { useTypewriterSequence } from 'hooks/useTypewriterSequence';
import { cn } from 'utils/cn';

const DEMO_CHAT = [
  { id: 'q', from: 'user', text: 'Démo : je cherche 60 unités d’un produit.' },
  { id: 'a', from: 'assistant', text: 'Exemple de réponse tapée deux caractères à la fois, avec une copie invisible qui réserve sa hauteur.' },
];

function DemoChat() {
  const [run, setRun] = useState(0);
  return (
    <div className="rounded-card border border-line bg-surface-raised p-card shadow-card">
      <ChatRun key={run} />
      <Button variant="outline" size="sm" className="mt-4" onClick={() => setRun((n) => n + 1)}>
        Rejouer
      </Button>
    </div>
  );
}

function ChatRun() {
  const { messages, finished } = useTypewriterSequence(DEMO_CHAT, { startDelay: 600 });
  return (
    <div className="space-y-3">
      {messages.map((message) => (
        <div
          key={message.id}
          className={cn(
            'max-w-[85%] rounded-card px-4 py-3 text-small',
            message.from === 'user' ? 'ms-auto bg-primary text-content-inverse' : 'bg-surface-muted text-content',
            message.status === 'pending' && 'invisible'
          )}
        >
          <TypedText text={message.text} shown={message.shown} status={message.status} />
        </div>
      ))}
      <p className="text-meta text-content-muted">{finished ? 'Terminé' : 'En cours…'}</p>
    </div>
  );
}

function DemoParallax() {
  const ref = useParallax({ speed: 0.2, max: 40 });
  return (
    <div className="relative h-48 overflow-hidden rounded-card bg-surface-muted">
      <div ref={ref} className="absolute -inset-y-12 inset-x-0 bg-gradient-to-b from-primary-100 via-primary-300 to-accent-200" />
      <span className="float-chip absolute start-4 top-4 rounded-full bg-surface-raised px-3 py-1 text-meta text-content shadow-overlay">
        float-chip
      </span>
      <p className="absolute bottom-4 start-4 text-label text-content">useParallax (désactivé sous md)</p>
    </div>
  );
}

export function MotionPreview() {
  return (
    <div className="space-y-10">
      <SplitHeading as="p" className="text-display text-content">
        Titre découpé <span className="text-gradient">mot par mot</span>
      </SplitHeading>

      <Stagger className="grid gap-4 sm:grid-cols-3">
        {['Reveal 1', 'Reveal 2', 'Reveal 3'].map((label) => (
          <StaggerItem key={label} className="hover-lift rounded-card border border-line bg-surface-raised p-card shadow-card">
            <p className="text-label text-content">{label}</p>
            <p className="mt-1 text-small text-content-secondary">Stagger de 90 ms, survol : hover-lift.</p>
          </StaggerItem>
        ))}
      </Stagger>

      <div className="flex flex-wrap items-end gap-8">
        <RingMeter value={92} label="Démo : 92 sur 100">
          <span className="text-h3 text-content">
            <CountUp value={92} suffix=" %" />
          </span>
        </RingMeter>
        <Gauge value={68} tone="accent" label="Démo : 68 sur 100">
          <span className="text-h3 text-content">
            <CountUp value={6.8} decimals={1} />
          </span>
        </Gauge>
        <p className="text-h1 text-content">
          <CountUp value={12500} suffix="+" />
        </p>
        <Button className="sheen">Bouton avec sheen</Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <DemoChat />
        <DemoParallax />
      </div>

      <Reveal variant="image" className="h-40 overflow-hidden rounded-card">
        <div className="ken-burns h-full w-full bg-gradient-to-br from-navy via-primary-800 to-primary-500" />
      </Reveal>
    </div>
  );
}
