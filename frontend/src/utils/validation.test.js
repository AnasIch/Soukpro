import { isEmail, isMoroccanPhone, passwordStrength, rules, validate } from './validation';

test('isEmail', () => {
  expect(isEmail('nom@entreprise.ma')).toBe(true);
  expect(isEmail('nom@entreprise')).toBe(false);
  expect(isEmail('nom entreprise.ma')).toBe(false);
});

test('isMoroccanPhone accepts local and international formats', () => {
  expect(isMoroccanPhone('06 12 34 56 78')).toBe(true);
  expect(isMoroccanPhone('+212 522-12-34-56')).toBe(true);
  expect(isMoroccanPhone('00212712345678')).toBe(true);
  expect(isMoroccanPhone('0812345678')).toBe(false);
  expect(isMoroccanPhone('061234')).toBe(false);
});

test('validate returns the first failing message per field', () => {
  const schema = {
    password: [rules.required(), rules.password()],
    confirm: [rules.required(), rules.matches('password')],
    terms: [rules.required('Obligatoire.')],
  };
  expect(validate({ password: '', confirm: '', terms: false }, schema)).toEqual({
    password: 'Ce champ est obligatoire.',
    confirm: 'Ce champ est obligatoire.',
    terms: 'Obligatoire.',
  });
  expect(validate({ password: 'abcdefgh1', confirm: 'abcdefgh1', terms: true }, schema)).toEqual({});
  expect(validate({ password: 'abcdefgh', confirm: 'x', terms: true }, schema)).toEqual({
    password: 'Au moins 8 caractères, dont une lettre et un chiffre.',
    confirm: 'Les mots de passe ne correspondent pas.',
  });
});

test('passwordStrength', () => {
  expect(passwordStrength('').score).toBe(0);
  expect(passwordStrength('abcdefgh').label).toBe('Faible');
  expect(passwordStrength('Abcdefgh1234!').score).toBe(4);
});
