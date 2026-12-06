/** Règles du formulaire de contact, partagées par la page et par la fonction d'envoi. */
export const LIMITS = {
  name: 100,
  email: 254,
  messageMin: 10,
  messageMax: 5000,
} as const

export interface ContactInput {
  name: string
  email: string
  message: string
}

export type ContactField = 'name' | 'email' | 'message'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateContact(
  input: Partial<Record<ContactField, unknown>>,
): { ok: true; data: ContactInput } | { ok: false; field: ContactField } {
  const name = typeof input.name === 'string' ? input.name.trim() : ''
  const email = typeof input.email === 'string' ? input.email.trim() : ''
  const message = typeof input.message === 'string' ? input.message.trim() : ''
  if (name.length < 1 || name.length > LIMITS.name) return { ok: false, field: 'name' }
  if (email.length > LIMITS.email || !EMAIL.test(email)) return { ok: false, field: 'email' }
  if (message.length < LIMITS.messageMin || message.length > LIMITS.messageMax) {
    return { ok: false, field: 'message' }
  }
  return { ok: true, data: { name, email, message } }
}
