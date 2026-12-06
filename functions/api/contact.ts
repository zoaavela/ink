import { handleContact, type Env } from '../_lib/contact'

interface Context {
  request: Request
  env: Env
}

export const onRequestPost = ({ request, env }: Context): Promise<Response> =>
  handleContact(request, env)

export const onRequest = (): Response =>
  new Response(JSON.stringify({ ok: false, error: 'méthode' }), {
    status: 405,
    headers: { Allow: 'POST', 'Content-Type': 'application/json; charset=utf-8' },
  })
