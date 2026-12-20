// Mock authentication service: no backend yet. Every function returns a
// Promise shaped like the future API (Spring Boot) so callers will not change
// when real endpoints replace these mocks. Accounts live in localStorage.

const ACCOUNTS_KEY = 'soukpro.mockAccounts';
const LATENCY_MS = process.env.NODE_ENV === 'test' ? 0 : 900;

/** Demo account, shown on the login screen. */
export const DEMO_ACCOUNT = {
  email: 'demo@soukpro.ma',
  username: 'demo',
  password: 'Demo2026!',
  role: 'commercant',
  name: 'Yassine Alaoui',
  businessName: 'Épicerie Al Baraka',
};

export class AuthError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const wait = (value) => new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS));
const fail = (code, message) =>
  new Promise((_, reject) => setTimeout(() => reject(new AuthError(code, message)), LATENCY_MS));

const readAccounts = () => {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) ?? [];
  } catch {
    return [];
  }
};
const allAccounts = () => [DEMO_ACCOUNT, ...readAccounts()];
const publicUser = ({ password, ...user }) => user;

/** POST /auth/login → { user, token } */
export function login({ identifier, password }) {
  const id = identifier.trim().toLowerCase();
  const account = allAccounts().find(
    (candidate) => candidate.email.toLowerCase() === id || candidate.username?.toLowerCase() === id
  );
  if (!account || account.password !== password) {
    return fail('invalid_credentials', 'Email, identifiant ou mot de passe incorrect.');
  }
  return wait({ user: publicUser(account), token: `mock-${Date.now()}` });
}

/** POST /auth/register → { user } */
export function register({ role, values }) {
  const email = values.email.trim().toLowerCase();
  if (allAccounts().some((account) => account.email.toLowerCase() === email)) {
    return fail('email_taken', 'Un compte existe déjà avec cette adresse email.');
  }
  const account = {
    role,
    email,
    password: values.password,
    name: role === 'fournisseur' ? values.contactName : values.fullName,
    businessName: role === 'fournisseur' ? values.companyName : values.businessName,
    city: values.city,
    phone: values.phone,
  };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...readAccounts(), account]));
  return wait({ user: publicUser(account) });
}

/** POST /auth/password-reset: always succeeds, so it never reveals which emails exist. */
export function requestPasswordReset() {
  return wait({ sent: true });
}
