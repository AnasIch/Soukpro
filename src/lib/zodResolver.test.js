import { z } from 'zod';
import { zodResolver } from './zodResolver';

const schema = z.object({ name: z.string().trim().min(2, 'Trop court'), group: z.string().min(1, 'Choisissez') });

test('returns the parsed values when valid', async () => {
  expect(await zodResolver(schema)({ name: '  Thé ', group: 'a' })).toEqual({ values: { name: 'Thé', group: 'a' }, errors: {} });
});

test('returns the first message per field when invalid', async () => {
  const { values, errors } = await zodResolver(schema)({ name: 'a', group: '' });
  expect(values).toEqual({});
  expect(errors.name).toEqual({ type: 'too_small', message: 'Trop court' });
  expect(errors.group.message).toBe('Choisissez');
});
