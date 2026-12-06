import PlainPage from '@/components/PlainPage'
import { isFilled, site } from '@/data/site'

export default function Legal() {
  const { legal } = site
  const publisher = `${site.name} ${legal.surname}`
  return (
    <PlainPage title="Mentions légales">
      <h2>Éditeur du site</h2>
      <p>
        {publisher}
        <br />
        {legal.address}
      </p>
      <h2>Directeur de la publication</h2>
      <p>{publisher}</p>
      <h2>Contact</h2>
      <p>
        {isFilled(site.email) ? <a href={`mailto:${site.email}`}>{site.email}</a> : site.email}
        <br />
        {isFilled(site.linkedin) ? (
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        ) : (
          site.linkedin
        )}
        <br />
        <a href={site.github} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </p>
      <h2>Hébergeur</h2>
      <p>{legal.host}</p>
      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes, les images de texture et le code de ce site sont l'œuvre de leur éditeur. Toute
        reproduction ou réutilisation sans son accord préalable est interdite. Les projets présentés
        restent la propriété de leurs auteurs et de leurs établissements.
      </p>
      <h2>Données personnelles et cookies</h2>
      <p>
        Ce site ne dépose aucun cookie et ne contient aucun formulaire. Aucune donnée personnelle
        n'est collectée par le site lui-même. Si vous écrivez à l'adresse indiquée ci-dessus, votre
        message n'est utilisé que pour vous répondre.
      </p>
      <p>
        La mesure d'audience, quand elle est activée, fonctionne sans cookie et ne conserve aucune
        donnée permettant d'identifier un visiteur.
      </p>
    </PlainPage>
  )
}
