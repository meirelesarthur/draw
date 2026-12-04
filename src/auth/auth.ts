const HASH = '5b834c3ad9542660ced48c3024e6c6f0abe7a1d9967c686095990129e8e4a583'

export type Memorial = 'padrao' | 'personalizado'

export const LOGIN_PATH: Record<Memorial, string> = {
  padrao: '/login-draw',
  personalizado: '/login-nery',
}

const key = (m: Memorial) => `dtl_v2_${m}`

export async function verificarSenha(input: string): Promise<boolean> {
  const msgBuffer = new TextEncoder().encode(input)
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  return hashHex === HASH
}

export function autenticar(m: Memorial): void {
  sessionStorage.setItem(key(m), 'ok')
}

export function sair(m: Memorial): void {
  sessionStorage.removeItem(key(m))
}

export function isAutenticado(m: Memorial): boolean {
  return sessionStorage.getItem(key(m)) === 'ok'
}
