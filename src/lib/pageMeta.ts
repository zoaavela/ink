import { findProject } from '@/data/projects'
import { site } from '@/data/site'

export interface PageMeta {
  title: string
  description: string
  /** Projet dont la texture sert d'image de partage, ou null pour l'image par défaut. */
  imageSlug: string | null
  index: boolean
}

export function getPageMeta(pathname: string): PageMeta {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/') {
    return {
      title: site.name,
      description: site.description,
      imageSlug: null,
      index: true,
    }
  }
  if (clean === '/mentions-legales') {
    return {
      title: `Mentions légales | ${site.name}`,
      description: `Mentions légales du site de ${site.name}.`,
      imageSlug: null,
      index: true,
    }
  }
  if (clean === '/parcours') {
    return {
      title: `Parcours | ${site.name}`,
      description: `Formation, expériences et compétences de ${site.name}.`,
      imageSlug: null,
      index: true,
    }
  }
  if (clean === '/jeu') {
    return {
      title: `Jeu | ${site.name}`,
      description: 'Page en construction.',
      imageSlug: null,
      index: false,
    }
  }
  if (clean === '/contact') {
    return {
      title: `Contact | ${site.name}`,
      description: `Écrire à ${site.name} : formulaire de contact, mail et réseaux.`,
      imageSlug: null,
      index: true,
    }
  }
  if (clean === '/archives') {
    return {
      title: `Archives | ${site.name}`,
      description: `Tous les projets de ${site.name}, du plus récent au plus ancien.`,
      imageSlug: null,
      index: true,
    }
  }
  const match = clean.match(/^\/projets\/([^/]+)$/)
  const project = match ? findProject(match[1]) : undefined
  if (project) {
    return {
      title: `${project.title} | ${site.name}`,
      description: project.summary,
      imageSlug: project.slug,
      index: true,
    }
  }
  return {
    title: `Page introuvable | ${site.name}`,
    description: 'Cette adresse ne mène à aucune page.',
    imageSlug: null,
    index: false,
  }
}
