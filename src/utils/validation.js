// Form validation helpers. Each rule returns an error message (French) or ''.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Moroccan numbers: 0 or +212 / 00212, then 5, 6 or 7 and 8 digits.
const PHONE_MA = /^(?:\+212|00212|0)[5-7]\d{8}$/;

export const isEmail = (value) => EMAIL.test(value.trim());
export const isMoroccanPhone = (value) => PHONE_MA.test(value.replace(/[\s.-]/g, ''));

export const rules = {
  required: (message = 'Ce champ est obligatoire.') => (value) =>
    (typeof value === 'boolean' ? value : String(value ?? '').trim()) ? '' : message,
  email: () => (value) => (!value || isEmail(value) ? '' : 'Saisissez une adresse email valide (ex. nom@entreprise.ma).'),
  phone: () => (value) => (!value || isMoroccanPhone(value) ? '' : 'Saisissez un numéro marocain valide (ex. 06 12 34 56 78).'),
  minLength: (min, message) => (value) =>
    !value || value.trim().length >= min ? '' : message ?? `${min} caractères minimum.`,
  password: () => (value) =>
    !value || (value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value))
      ? ''
      : 'Au moins 8 caractères, dont une lettre et un chiffre.',
  matches: (field, message = 'Les mots de passe ne correspondent pas.') => (value, values) =>
    !value || value === values[field] ? '' : message,
};

/** Runs `schema` ({ field: [rule, …] }) on `values`; returns { field: message } for failures. */
export function validate(values, schema) {
  return Object.entries(schema).reduce((errors, [field, fieldRules]) => {
    const message = fieldRules.map((rule) => rule(values[field], values)).find(Boolean);
    if (message) errors[field] = message;
    return errors;
  }, {});
}

/** 0–4 password strength score with a French label, for the strength meter. */
export function passwordStrength(password = '') {
  if (!password) return { score: 0, label: '' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  const labels = ['Très faible', 'Faible', 'Moyen', 'Bon', 'Excellent'];
  return { score, label: labels[score] };
}
