import type { DuoName, ModeIndex } from '@/lib/ink/palettes'

/*
 * Pour ajouter un projet, ajouter un objet à la liste `projects` ci-dessous.
 * Rien d'autre à modifier : la liste, la page, le sitemap et l'image de partage
 * se construisent à partir de ce fichier.
 *
 * Motifs (mode) : 0 taches, 1 marbrures, 2 pelage, 3 spirale, 4 fleur, 5 cellules.
 * Duos : bordeaux, turquoise, rouge, rose.
 * Deux projets voisins dans la liste doivent avoir un motif et un duo différents.
 * Quand le vrai contenu est écrit, supprimer `exemple: true`.
 */
export interface Project {
  title: string
  slug: string
  category: string
  year: string
  stack: string[]
  role: string
  /** Description courte, affichée dans la liste. */
  summary: string
  /** Texte de la section « Le projet ». */
  text: string
  /** Texte de la section « Ce que j'ai fait ». */
  did: string
  /** Texte de la section « Ce que j'ai appris ». */
  learned: string
  demoUrl?: string
  codeUrl?: string
  seed: number
  mode: ModeIndex
  duo: DuoName
  exemple?: true
}

const todoDid = '[À écrire : ta part précise du travail]'
const todoLearned = "[À écrire : une difficulté et comment tu l'as résolue]"

export const projects: Project[] = [
  {
    title: 'Météo locale',
    slug: 'meteo-locale',
    category: 'Data',
    year: '2025',
    stack: ['Python', 'FastAPI', 'Docker'],
    role: '[ta part]',
    summary: 'Prévisions de ma ville à partir de données ouvertes, servies par une petite API.',
    text: 'Prévisions de ma ville à partir de données ouvertes, servies par une petite API.',
    did: todoDid,
    learned: todoLearned,
    seed: 1.3,
    mode: 0,
    duo: 'bordeaux',
    exemple: true,
  },
  {
    title: 'Pipeline de déploiement',
    slug: 'pipeline-de-deploiement',
    category: 'DevOps',
    year: '2025',
    stack: ['GitHub Actions', 'Terraform'],
    role: '[ta part]',
    summary: 'Mise en ligne automatique de mes projets à chaque commit.',
    text: 'Mise en ligne automatique de mes projets à chaque commit.',
    did: todoDid,
    learned: todoLearned,
    seed: 4.7,
    mode: 3,
    duo: 'turquoise',
    exemple: true,
  },
  {
    title: 'Appli de révisions',
    slug: 'appli-de-revisions',
    category: 'Dev',
    year: '2024',
    stack: ['React', 'TypeScript'],
    role: '[ta part]',
    summary: 'Fiches partagées entre étudiants, avec répétition espacée.',
    text: 'Fiches partagées entre étudiants, avec répétition espacée.',
    did: todoDid,
    learned: todoLearned,
    seed: 8.2,
    mode: 4,
    duo: 'rouge',
    exemple: true,
  },
  {
    title: 'Sorties musicales',
    slug: 'sorties-musicales',
    category: 'Data',
    year: '2024',
    stack: ['Python', 'pandas'],
    role: '[ta part]',
    summary: 'Les albums de la semaine et leurs tendances, chaque vendredi.',
    text: 'Les albums de la semaine et leurs tendances, chaque vendredi.',
    did: todoDid,
    learned: todoLearned,
    seed: 12.9,
    mode: 1,
    duo: 'rose',
    exemple: true,
  },
  {
    title: 'Jeu de la vie',
    slug: 'jeu-de-la-vie',
    category: 'Dev',
    year: '2023',
    stack: ['Rust', 'WebAssembly'],
    role: '[ta part]',
    summary: "L'automate de Conway, rapide dans le navigateur.",
    text: "L'automate de Conway, rapide dans le navigateur.",
    did: todoDid,
    learned: todoLearned,
    seed: 17.4,
    mode: 5,
    duo: 'bordeaux',
    exemple: true,
  },
  {
    title: 'Supervision serveur',
    slug: 'supervision-serveur',
    category: 'DevOps',
    year: '2025',
    stack: ['Grafana', 'Prometheus'],
    role: '[ta part]',
    summary: 'Métriques de mon serveur perso et alertes sur téléphone.',
    text: 'Métriques de mon serveur perso et alertes sur téléphone.',
    did: todoDid,
    learned: todoLearned,
    seed: 21.1,
    mode: 2,
    duo: 'turquoise',
    exemple: true,
  },
]

export function findProject(slug: string | undefined): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

export function findIndex(slug: string | undefined): number {
  return projects.findIndex((p) => p.slug === slug)
}
