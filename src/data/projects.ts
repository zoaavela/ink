import type { DuoName, ModeIndex } from '@/lib/ink/palettes'

/*
 * Pour ajouter un projet, ajouter un objet à la liste `projects` ci-dessous.
 * Rien d'autre à modifier : la liste, la page, le sitemap et l'image de partage
 * se construisent à partir de ce fichier.
 *
 * Motifs (mode) : 0 taches, 1 marbrures, 2 pelage, 3 spirale, 4 fleur, 5 cellules.
 * Duos : bordeaux, turquoise, rouge, rose.
 * Deux projets voisins dans la liste doivent avoir un motif et un duo différents.
 * `selection: true` : le projet est affiché sur l'accueil ; les autres restent dans /archives.
 * Quand le vrai contenu est écrit, supprimer `exemple: true`.
 */
export interface Project {
  title: string
  slug: string
  category: string
  year: string
  stack: string[]
  /** Mots-clés du nuage de mots de l'accueil, tirés du contenu du projet. */
  keywords: string[]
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
  /** Affiché sur l'accueil. Tous les projets figurent dans /archives. */
  selection: boolean
  seed: number
  mode: ModeIndex
  duo: DuoName
  exemple?: true
}

export const projects: Project[] = [
  {
    title: 'Vision',
    slug: 'vision',
    category: 'Data',
    year: '2026',
    stack: ['React', 'Symfony', 'Chart.js', 'Leaflet'],
    keywords: [
      'INSEE',
      'logements sociaux',
      'visualisation de données',
      'cartographie',
      'API sécurisée',
      'PHP',
      'indicateurs',
      'matrice territoriale',
    ],
    role: 'Lead data',
    summary:
      'Application de visualisation des données INSEE sur les logements sociaux, pour aider les acteurs du secteur à décider',
    text: "Application web fullstack construite sur les données INSEE du suivi des logements sociaux en France, de 2020 à 2023. Les données étaient déjà propres. Le travail a porté sur le choix des indicateurs et l'analyse, pour construire des modules qui ont un sens pour l'utilisateur, comme une matrice territoriale qui croise dynamique démographique et solidité économique, de la commune au niveau national.",
    did: 'La partie data, du choix des indicateurs à leur mise en forme dans les graphiques et la carte.',
    learned:
      "Ma première vraie utilisation de Symfony, sur un projet de cette taille. Il s'est montré bien adapté pour construire une API sécurisée dans un délai court.",
    demoUrl: 'https://v1sion.pages.dev/',
    codeUrl: 'https://github.com/zoaavela/vision',
    selection: true,
    seed: 3.1,
    mode: 0,
    duo: 'bordeaux',
  },
  {
    title: 'Exploration du Tibet',
    slug: 'exploration-du-tibet',
    category: 'Dev',
    year: '2026',
    stack: ['React', 'Three.js', 'React Three Fiber', 'GeoJSON'],
    keywords: [
      'WebGL',
      'modélisation 3D',
      'Blender',
      'globe interactif',
      'cartographie',
      'phurba',
      'Sowa Rigpa',
      'dzongs',
      'drogpa',
    ],
    role: 'Développeur front-end',
    summary:
      'Site de découverte culturelle du Tibet, avec un globe interactif, un objet 3D et des articles de fond',
    text: "Il fallait choisir une région du monde, mener une vraie recherche documentaire, modéliser un objet en 3D et présenter le tout sur un site. Le site réunit un phurba, dague rituelle modélisée sous Blender avec des points d'interaction, un globe construit sur des données GeoJSON, et des articles sur la médecine Sowa Rigpa, l'architecture des dzongs et le nomadisme drogpa.",
    did: "Le développement front-end, l'intégration du modèle 3D et de ses points d'interaction, et le globe.",
    learned:
      "Aligner les points d'interaction sur les bonnes parties du modèle demande de travailler avec la modélisation dès le départ, pas après. Et une carte, même sans back-end, exige des données géographiques vérifiées, surtout pour une région aux frontières sensibles.",
    demoUrl: 'https://tibet-art.pages.dev/',
    codeUrl: 'https://github.com/zoaavela/tibet',
    selection: true,
    seed: 7.4,
    mode: 3,
    duo: 'turquoise',
  },
  {
    title: 'logCleaner',
    slug: 'logcleaner',
    category: 'DevOps',
    year: '2026',
    stack: ['Python', 'Expressions régulières', 'CLI'],
    keywords: [
      'logs Apache',
      'Syslog',
      'analyse de logs',
      'bibliothèque standard',
      'zéro dépendance',
      'Python pur',
    ],
    role: 'Seul',
    summary:
      'Outil en ligne de commande qui nettoie et analyse des fichiers de logs, sans aucune dépendance',
    text: "Un utilitaire en Python pur pour traiter de gros volumes de logs Apache, Syslog ou applicatifs. Quatre modules, chacun avec un seul rôle : le point d'entrée, l'interface terminal, la manipulation des fichiers et la configuration des expressions régulières.",
    did: "Tout, de l'architecture aux patterns.",
    learned:
      "La vitesse vient souvent de ce qu'on n'importe pas. Seulement la bibliothèque standard et des expressions régulières compilées.",
    codeUrl: 'https://github.com/zoaavela/logCleaner',
    selection: true,
    seed: 11.8,
    mode: 5,
    duo: 'rose',
  },
  {
    title: 'Web documentaire tennis',
    slug: 'web-documentaire-tennis',
    category: 'Dev',
    year: '2025',
    stack: ['HTML', 'CSS', 'JavaScript'],
    keywords: [
      'web documentaire',
      'interview',
      'podcast',
      'audio',
      'galerie photo',
      'sans framework',
    ],
    role: 'Seul',
    summary:
      'Web documentaire sur le tennis, avec une interview au club de Meaux, un podcast, des articles et une galerie photo',
    text: 'Un site qui fait cohabiter data, interview de terrain, podcast audio, quatre articles et une galerie photo, sans framework.',
    did: 'Le contenu journalistique et le développement.',
    learned:
      "Séparer les phases, le contenu d'abord, l'intégration ensuite. Un web documentaire tient autant à son contenu qu'à son code.",
    demoUrl: 'https://zoaavela.github.io/webDocumentary/',
    codeUrl: 'https://github.com/zoaavela/webDocumentary',
    selection: true,
    seed: 15.2,
    mode: 2,
    duo: 'rouge',
  },
  {
    title: 'AirClub',
    slug: 'airclub',
    category: 'Dev',
    year: '2025',
    stack: ['HTML', 'CSS', 'JavaScript', 'Bootstrap'],
    keywords: ["club d'aviation", 'refonte de site', 'page unique', 'responsive', 'GitHub Pages'],
    role: 'Seul',
    summary: "Refonte complète du site d'un club d'aviation, design, structure et contenu",
    text: 'Repartir de zéro sur un site existant pour en faire une page unique propre et cohérente.',
    did: "Tout, jusqu'au déploiement sur GitHub Pages.",
    learned:
      'Bootstrap accélère, à condition de savoir quand le surcharger pour garder son propre design.',
    demoUrl: 'https://zoaavela.github.io/airclubWebsite/',
    codeUrl: 'https://github.com/zoaavela/airclubWebsite',
    selection: true,
    seed: 19.6,
    mode: 1,
    duo: 'turquoise',
  },
  {
    title: 'Travel Agency',
    slug: 'travel-agency',
    category: 'Dev',
    year: '2024',
    stack: ['HTML', 'CSS', 'JavaScript'],
    keywords: [
      'agence de voyage',
      'formulaire',
      'DOM',
      'événements',
      'JavaScript natif',
      'sans framework',
    ],
    role: 'Seul',
    summary:
      "Mon premier site, la vitrine d'une agence de voyage fictive, retravaillée au fil du temps",
    text: "Trois pages, dont un formulaire, améliorées par itérations à mesure que j'apprenais, sans jamais passer à un framework.",
    did: 'Tout.',
    learned:
      "Rester en JavaScript natif m'a obligé à comprendre le DOM, les événements et le CSS. Tout le reste est devenu plus simple ensuite.",
    demoUrl: 'https://zoaavela.github.io/travelAgencyWebsite/',
    codeUrl: 'https://github.com/zoaavela/travelAgencyWebsite',
    selection: true,
    seed: 24.3,
    mode: 4,
    duo: 'rose',
  },
]

export function findProject(slug: string | undefined): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

export function findIndex(slug: string | undefined): number {
  return projects.findIndex((p) => p.slug === slug)
}
