/*
 * Contenu de la page /parcours. Chaque section est un tableau à deux colonnes :
 * `label` à gauche, `title` puis les lignes de détail à droite.
 */
export interface ParcoursRow {
  label: string
  title: string
  /** Lignes secondaires, une par ligne affichée. */
  lines?: string[]
}

export interface ParcoursSection {
  heading: string
  rows: ParcoursRow[]
}

export const parcours: ParcoursSection[] = [
  {
    heading: 'Expériences',
    rows: [
      {
        label: 'Depuis septembre 2026',
        title: 'Alternant data',
        lines: [
          'Ministère de la Transition écologique',
          "Développement et hébergement d'outils d'automatisation pour mon service",
          "Ces outils réduisent nettement le temps de traitement des dossiers de l'équipe",
        ],
      },
      {
        label: '2 mois',
        title: 'Stagiaire',
        lines: [
          'Gleam Agency',
          "Conception d'un outil d'aide à l'écriture pour les artistes d'un label",
        ],
      },
      {
        label: '16 juin au 18 juillet 2025',
        title: 'Stagiaire data et innovation',
        lines: [
          'La Banque Postale, Issy-les-Moulineaux',
          "Industrialisation de scripts d'extraction de données et automatisation de traitements (PHP, PostgreSQL)",
          'Outils data internes, imports et exports automatisés (Python, PostgreSQL), avec des interfaces de consultation',
        ],
      },
    ],
  },
  {
    heading: 'Formation',
    rows: [
      {
        label: 'Depuis septembre 2026',
        title: 'Cycle ingénieur Big Data et Machine Learning',
        lines: ['EFREI Paris, en alternance', 'En 1re année'],
      },
      {
        label: '2024 à 2026',
        title: "BUT Métiers du multimédia et de l'internet",
        lines: [
          'IUT de Meaux, Université Gustave Eiffel',
          'Parcours développement web et dispositifs interactifs',
          'Major de promotion les deux années',
        ],
      },
    ],
  },
  {
    heading: 'Compétences',
    rows: [
      {
        label: 'Data',
        title: 'SQL (PostgreSQL, MySQL), Python (pandas, scikit-learn), Power BI, notions de GCP',
      },
      { label: 'Dev', title: 'Python, PHP, Java, React, Symfony, Angular' },
      { label: 'DevOps', title: 'Git, Docker, CI/CD avec GitHub Actions et GitLab, Linux' },
    ],
  },
  {
    heading: 'Langues',
    rows: [
      { label: 'Français', title: 'Langue maternelle' },
      { label: 'Anglais', title: 'C1' },
      { label: 'Espagnol', title: 'Notions' },
    ],
  },
]

/** Nom du fichier reçu par le visiteur quand il télécharge le CV. */
export const CV_FILENAME = 'CV_Enzo_Abdi.pdf'
