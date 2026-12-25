// Messages sent to the SoukPro team from the contact page (open to visitors).
import { CONTACT_MESSAGE_MAX, CONTACT_PROFILES, CONTACT_SUBJECTS } from 'data/contact';
import { isEmail, isMoroccanPhone } from 'utils/validation';
import { request } from './api';
import { ServiceError } from './errors';
import { updateDb } from './mock/db';
import { newId, nowIso } from './mock/mutations';
import { getSessionUser } from './session';

/** The form values, cleaned, or a ServiceError (the same checks as the form). */
export function cleanContactMessage(values = {}) {
  const name = String(values.name ?? '').trim();
  const email = String(values.email ?? '').trim();
  const phone = String(values.phone ?? '').trim();
  const message = String(values.message ?? '').trim();
  if (name.length < 2) throw new ServiceError('validation', 'Indiquez votre nom.');
  if (!isEmail(email)) throw new ServiceError('validation', 'Saisissez une adresse email valide.');
  if (phone && !isMoroccanPhone(phone)) throw new ServiceError('validation', 'Saisissez un numéro marocain valide.');
  if (!CONTACT_PROFILES.some((item) => item.value === values.profile)) throw new ServiceError('validation', 'Indiquez qui vous êtes.');
  if (!CONTACT_SUBJECTS.some((item) => item.value === values.subject)) throw new ServiceError('validation', 'Choisissez un sujet.');
  if (message.length < 10) throw new ServiceError('validation', 'Décrivez votre demande en quelques mots.');
  if (message.length > CONTACT_MESSAGE_MAX) throw new ServiceError('validation', `${CONTACT_MESSAGE_MAX} caractères au maximum.`);
  return { name, email, phone, profile: values.profile, subject: values.subject, orderId: String(values.orderId ?? '').trim(), message };
}

/** POST /contact { name, email, phone?, profile, subject, orderId?, message } → { reference }. */
export function sendContactMessage(values) {
  return request({
    method: 'POST',
    path: '/contact',
    body: values,
    mock: () => {
      const clean = cleanContactMessage(values);
      const reference = `SP-${Date.now().toString(36).slice(-6).toUpperCase()}`;
      updateDb((db) => ({
        ...db,
        contactMessages: [...(db.contactMessages ?? []), { id: newId('contact'), reference, ...clean, accountId: getSessionUser()?.id ?? null, at: nowIso() }],
      }));
      return { reference };
    },
  });
}
