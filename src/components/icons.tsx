import { ArrowLeft, ArrowUpRight, Envelope, FileText, LinkedinLogo } from '@phosphor-icons/react'
import { siGithub } from 'simple-icons'

/* Icônes de 16 px, graisse light, couleur du texte, masquées aux lecteurs d'écran. */
const common = { size: 16, weight: 'light', 'aria-hidden': true } as const

export const CvIcon = () => <FileText {...common} />
export const MailIcon = () => <Envelope {...common} />
export const BackIcon = () => <ArrowLeft {...common} />
export const ExternalIcon = () => <ArrowUpRight {...common} />
/* simple-icons ne propose plus le logo LinkedIn : on utilise celui de Phosphor. */
export const LinkedinIcon = () => <LinkedinLogo {...common} />

export const GithubIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
  >
    <path d={siGithub.path} />
  </svg>
)
