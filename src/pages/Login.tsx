import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { verificarSenha, autenticar, isAutenticado } from '../auth/auth'
import type { Memorial } from '../auth/auth'
import LoadingScreen from '../components/LoadingScreen'
import logoDrawLight from '../assets/logo-draw-light.svg'
import logoDrawDark from '../assets/logo-draw.svg'
import logoNery from '../assets/logo-nery.png'
import styles from './Login.module.css'

const VARIANTS: Record<Memorial, {
  titulo: string[]; sub: string; legal: string; hint: string; alt: string
  logoLeft: string; logoRight: string; invertLeft: boolean
  vars: Record<string, string>
}> = {
  padrao: {
    titulo: ['Memorial', 'Jurídico', 'Digital'],
    sub: 'Plataforma privada para acompanhamento estratégico de processos complexos.',
    legal: 'Acesso restrito. Uso exclusivo de clientes e colaboradores autorizados.',
    hint: 'Draw the Law, ambiente confidencial',
    alt: 'Draw the Law',
    logoLeft: logoDrawDark, logoRight: logoDrawLight, invertLeft: false,
    vars: {
      '--lg-bg': '#eeeef3', '--lg-dark': '#071445', '--lg-accent': '#724AFF', '--lg-accent-hover': '#5b37e0',
      '--font-raleway': "'Manrope', sans-serif", '--font-inter': "'Manrope', sans-serif",
    },
  },
  personalizado: {
    titulo: ['Memorial', 'Personalizado', 'Caso José'],
    sub: 'Acompanhamento estratégico e documentos do caso, em ambiente privado.',
    legal: 'Acesso restrito. Uso exclusivo de clientes e colaboradores autorizados de NERY Advogados.',
    hint: 'NERY Advogados, ambiente confidencial',
    alt: 'NERY Advogados',
    logoLeft: logoNery, logoRight: logoNery, invertLeft: true,
    vars: {
      '--lg-bg': '#fef6f1', '--lg-dark': '#634f51', '--lg-accent': '#c85c0e', '--lg-accent-hover': '#a84c0b',
    },
  },
}

export default function Login({ variant }: { variant: Memorial }) {
  const v = VARIANTS[variant]
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [errKey, setErrKey] = useState(0)
  const [showLoading, setShowLoading] = useState(false)
  const [loadingExiting, setLoadingExiting] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (isAutenticado(variant)) navigate(`/memorial-${variant}`, { replace: true })
  }, [navigate, variant])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setErro(false)
    setTimeout(async () => {
      if (await verificarSenha(senha)) {
        autenticar(variant)
        setShowLoading(true)
        setTimeout(() => setLoadingExiting(true), 4600)
        setTimeout(() => navigate(`/memorial-${variant}`, { replace: true }), 5000)
      } else {
        setErro(true)
        setErrKey(k => k + 1)
        setSenha('')
        setLoading(false)
      }
    }, 600)
  }

  if (showLoading) return <LoadingScreen exiting={loadingExiting} variant={variant} />

  return (
    <div className={styles.root} style={v.vars as React.CSSProperties}>
      <div className={styles.card}>

        {/* ── LEFT PANEL ── */}
        <div className={styles.left}>
          <div className={styles.leftTop}>
            <div className={styles.brand}>
              <img src={v.logoLeft} alt={v.alt} className={styles.brandLogoImg} style={v.invertLeft ? { filter: 'brightness(0) invert(1)' } : undefined} />
            </div>
            <h1 className={styles.leftTitle}>
              {v.titulo.map((l, i) => <span key={l}>{i > 0 && <br />}{l}</span>)}
            </h1>
            <p className={styles.leftSub}>{v.sub}</p>
          </div>

          <div className={styles.leftBottom}>
            <div className={styles.leftDivider} />
            <p className={styles.leftLegal}>{v.legal}</p>
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className={styles.right}>
          <form className={styles.form} onSubmit={handleSubmit}>

            <div className={styles.rightHeader}>
              <div className={styles.rightLogo}>
                <img src={v.logoRight} alt={v.alt} className={styles.rightLogoImg} />
              </div>
              <h2 className={styles.cardTitle}>Bem-vindo de volta</h2>
              <p className={styles.cardEyebrow}>Acesse sua conta para continuar</p>
            </div>

            <div className={styles.field}>
              <label className={styles.label} htmlFor="senha">Senha de acesso</label>
              <div className={styles.inputWrap}>
                <input
                  key={errKey}
                  id="senha"
                  type={showPass ? 'text' : 'password'}
                  className={`${styles.input} ${erro ? styles.inputError : ''}`}
                  value={senha}
                  onChange={e => { setSenha(e.target.value); setErro(false) }}
                  placeholder="••••••••••"
                  autoComplete="current-password"
                  autoFocus
                />
                <button
                  type="button"
                  className={styles.eyeBtn}
                  onClick={() => setShowPass(v => !v)}
                  aria-label={showPass ? 'Ocultar senha' : 'Mostrar senha'}
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff /> : <Eye />}
                </button>
              </div>
              {erro && (
                <p className={styles.errorMsg}>Senha incorreta. Tente novamente.</p>
              )}
            </div>

            <button
              type="submit"
              className={styles.btn}
              disabled={loading || !senha}
            >
              {loading
                ? <><span className={styles.spinner} /> Verificando…</>
                : 'Entrar na plataforma'
              }
            </button>

            <p className={styles.hint}>{v.hint}</p>
          </form>
        </div>

      </div>
    </div>
  )
}

function Eye() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 10s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/>
      <circle cx="10" cy="10" r="2.5"/>
    </svg>
  )
}

function EyeOff() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 2l16 16M8.5 8.6A2.5 2.5 0 0012.4 12.5M6 5.2C3.5 6.8 2 10 2 10s3 5.5 8 5.5a8 8 0 003.7-.9M14.5 14C16.8 12.3 18 10 18 10s-3-5.5-8-5.5c-.8 0-1.6.1-2.3.3"/>
    </svg>
  )
}
