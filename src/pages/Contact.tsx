import { useState, type FormEvent } from 'react'
import PlainPage from '@/components/PlainPage'
import { isFilled, site } from '@/data/site'
import { LIMITS, validateContact, type ContactField } from '@/lib/contactSchema'
import styles from './Contact.module.css'

type Status = 'idle' | 'sending' | 'sent'

const FIELD_ERRORS: Record<ContactField, string> = {
  name: `Indiquez votre nom (${LIMITS.name} caractères au plus)`,
  email: 'Indiquez une adresse mail valide',
  message: `Le message doit faire entre ${LIMITS.messageMin} et ${LIMITS.messageMax} caractères`,
}
const SEND_ERROR = "Le message n'a pas pu être envoyé, écrivez directement à l'adresse ci-dessous"

export default function Contact() {
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const [openedAt] = useState(() => Date.now())

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    const form = new FormData(event.currentTarget)
    const fields = {
      name: String(form.get('name') ?? ''),
      email: String(form.get('email') ?? ''),
      message: String(form.get('message') ?? ''),
    }
    const checked = validateContact(fields)
    if (!checked.ok) {
      setError(FIELD_ERRORS[checked.field])
      return
    }
    setError('')
    setStatus('sending')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...checked.data,
          website: String(form.get('website') ?? ''),
          openedAt,
        }),
      })
      const result = (await response.json()) as { ok?: boolean; error?: string }
      if (response.ok && result.ok) {
        setStatus('sent')
        return
      }
      const field = result.error as ContactField | undefined
      setError(field && field in FIELD_ERRORS ? FIELD_ERRORS[field] : SEND_ERROR)
    } catch {
      setError(SEND_ERROR)
    }
    setStatus('idle')
  }

  return (
    <PlainPage title="Contact" wide>
      <h2>Écrire un message</h2>
      {status === 'sent' ? (
        <p role="status">Merci, votre message a bien été envoyé</p>
      ) : (
        <form className={styles.form} onSubmit={submit} noValidate>
          <label className={styles.field}>
            <span className={styles.label}>Nom</span>
            <input
              className={styles.input}
              name="name"
              type="text"
              autoComplete="name"
              maxLength={LIMITS.name}
              required
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Adresse mail</span>
            <input
              className={styles.input}
              name="email"
              type="email"
              autoComplete="email"
              maxLength={LIMITS.email}
              required
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Message</span>
            <textarea
              className={styles.input}
              name="message"
              rows={6}
              maxLength={LIMITS.messageMax}
              required
            />
          </label>
          {/* Piège à robots : invisible et hors de la navigation, seul un robot le remplit. */}
          <div className={styles.trap} aria-hidden="true">
            <label>
              Site web
              <input name="website" type="text" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <p className={styles.error} role="alert">
            {error}
          </p>
          <button className={styles.submit} type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Envoi en cours' : 'Envoyer'}
          </button>
        </form>
      )}
      <h2>Autres moyens</h2>
      <p>
        {isFilled(site.email) && <a href={`mailto:${site.email}`}>{site.email}</a>}
        <br />
        <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn
        </a>
        <br />
        <a href={site.github} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </p>
    </PlainPage>
  )
}
