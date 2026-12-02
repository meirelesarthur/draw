import logoDraw from '../assets/logo-draw.svg'
import styles from './LoadingScreen.module.css'

interface Props {
  exiting?: boolean
}

export default function LoadingScreen({ exiting = false }: Props) {
  return (
    <div className={`${styles.overlay} ${exiting ? styles.exiting : ''}`}>
      <div className={styles.label}>
        <img src={logoDraw} alt="Draw the Law" className={styles.logo} />
      </div>
    </div>
  )
}
