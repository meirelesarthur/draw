import MagicRings from './MagicRings'
import logoDraw from '../assets/logo-draw.svg'
import logoNery from '../assets/logo-nery.png'
import styles from './LoadingScreen.module.css'

interface Props {
  exiting?: boolean
  variant?: 'padrao' | 'personalizado'
}

const THEME = {
  padrao:        { bg: '#071445', c1: '#724AFF', c2: '#BD48D0', logo: logoDraw, alt: 'Draw the Law', invert: false },
  personalizado: { bg: '#634f51', c1: '#c85c0e', c2: '#f0a46b', logo: logoNery, alt: 'NERY Advogados', invert: true },
}

export default function LoadingScreen({ exiting = false, variant = 'padrao' }: Props) {
  const t = THEME[variant]
  return (
    <div className={`${styles.overlay} ${exiting ? styles.exiting : ''}`} style={{ background: t.bg }}>
      <div className={styles.rings}>
        <MagicRings
          color={t.c1}
          colorTwo={t.c2}
          ringCount={6}
          speed={1.1}
          attenuation={9}
          lineThickness={2.5}
          baseRadius={0.28}
          radiusStep={0.09}
          scaleRate={0.12}
          opacity={1}
          noiseAmount={0.06}
          ringGap={1.6}
          fadeIn={0.6}
          fadeOut={0.55}
          followMouse={false}
          parallax={0}
        />
        <div className={styles.label}>
          <img src={t.logo} alt={t.alt} className={styles.logo} style={t.invert ? { filter: 'brightness(0) invert(1)' } : undefined} />
        </div>
      </div>
    </div>
  )
}
