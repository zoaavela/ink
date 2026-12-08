import { gameTexture } from '@/data/game'
import { useSecretClicks } from '@/lib/useSecretClicks'
import InkImage from './InkImage'
import type { Texture } from '@/lib/ink/palettes'

/** Image fixe d'une page projet sur téléphone : même accès secret que la texture animée. */
export default function SecretImage({ project }: { project: Texture }) {
  const clicks = useSecretClicks()
  return (
    <div className={clicks.className} onClick={clicks.onClick}>
      <InkImage project={clicks.special ? gameTexture : project} priority />
    </div>
  )
}
