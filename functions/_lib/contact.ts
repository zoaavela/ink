import { validateContact } from '../../src/lib/contactSchema'

/** Variables d'environnement, à définir dans le tableau de bord Cloudflare (jamais dans le dépôt). */
export interface Env {
  RESEND_API_KEY?: string
  CONTACT_TO?: string
  CONTACT_FROM?: string
}

/** Délai minimal entre l'ouverture du formulaire et l'envoi : les robots remplissent plus vite. */
const MIN_FILL_MS = 3000
const MAX_BODY_CHARS = 12_000

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })

const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim()

/**
 * Reçoit le formulaire de contact et l'envoie par mail via l'API de Resend.
 * `send` est injectable pour les tests.
 */
export async function handleContact(
  request: Request,
  env: Env,
  send: typeof fetch = fetch,
): Promise<Response> {
  // Même origine uniquement
  const origin = request.headers.get('Origin')
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return json(403, { ok: false, error: 'origin' })
  }
  if (!(request.headers.get('Content-Type') ?? '').includes('application/json')) {
    return json(415, { ok: false, error: 'format' })
  }

  const raw = await request.text()
  if (raw.length > MAX_BODY_CHARS) return json(413, { ok: false, error: 'taille' })
  let payload: Record<string, unknown>
  try {
    payload = JSON.parse(raw) as Record<string, unknown>
  } catch {
    return json(400, { ok: false, error: 'format' })
  }

  // Piège à robots : un champ caché que seul un robot remplit. Réponse de succès, rien d'envoyé.
  if (typeof payload.website === 'string' && payload.website.trim() !== '') {
    return json(200, { ok: true })
  }
  const openedAt = Number(payload.openedAt)
  if (!Number.isFinite(openedAt) || Date.now() - openedAt < MIN_FILL_MS) {
    return json(400, { ok: false, error: 'rapide' })
  }

  const checked = validateContact(payload)
  if (!checked.ok) return json(400, { ok: false, error: checked.field })

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) {
    return json(500, { ok: false, error: 'configuration' })
  }

  const { name, email, message } = checked.data
  let response: Response
  try {
    response = await send('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: oneLine(`Message de ${name} via le portfolio`),
        text: `De : ${oneLine(name)} <${email}>\n\n${message}`,
      }),
    })
  } catch {
    return json(502, { ok: false, error: 'envoi' })
  }
  if (!response.ok) {
    console.error('Envoi refusé par le service de mail', response.status)
    return json(502, { ok: false, error: 'envoi' })
  }
  return json(200, { ok: true })
}
