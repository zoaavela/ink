import IconLabel from '@/components/IconLabel'
import { LinkedinIcon } from '@/components/icons'
import PlainPage from '@/components/PlainPage'
import { isFilled, site } from '@/data/site'

export default function Legal() {
  return (
    <PlainPage title="Mentions légales">
      <h2>Éditeur du site</h2>
      <p>[À compléter : nom, prénom, adresse ou mention de domiciliation]</p>
      <h2>Directeur de la publication</h2>
      <p>[À compléter]</p>
      <h2>Contact</h2>
      <p>
        {isFilled(site.email) ? <a href={`mailto:${site.email}`}>{site.email}</a> : site.email}
        <br />
        {isFilled(site.linkedin) ? (
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
            <IconLabel icon={<LinkedinIcon />}>LinkedIn</IconLabel>
          </a>
        ) : (
          site.linkedin
        )}
      </p>
      <h2>Hébergeur</h2>
      <p>[À compléter : nom, adresse et téléphone de l'hébergeur]</p>
      <h2>Propriété intellectuelle</h2>
      <p>[À compléter : conditions de réutilisation des textes et des visuels]</p>
      <h2>Données personnelles et cookies</h2>
      <p>Ce site ne dépose aucun cookie.</p>
      <p>[À compléter : outil de mesure d'audience retenu et données qu'il traite]</p>
    </PlainPage>
  )
}
