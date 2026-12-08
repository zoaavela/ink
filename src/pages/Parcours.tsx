import PlainPage from '@/components/PlainPage'
import { CV_FILENAME, parcours } from '@/data/parcours'
import { site } from '@/data/site'
import styles from './Parcours.module.css'

export default function Parcours() {
  return (
    <PlainPage title="Parcours" wide>
      <div className={styles.content}>
        <a href={site.cv} download={CV_FILENAME} className={styles.download}>
          Télécharger le CV
        </a>
        {parcours.map((section) => (
          <section key={section.heading} className={styles.section}>
            <h2>{section.heading}</h2>
            <dl className={styles.table}>
              {section.rows.map((row) => (
                <div key={row.label} className={styles.row}>
                  <dt className={styles.label}>{row.label}</dt>
                  <dd className={styles.value}>
                    <span className={styles.line}>{row.title}</span>
                    {row.lines?.map((line) => (
                      <span key={line} className={`${styles.line} ${styles.detail}`}>
                        {line}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </PlainPage>
  )
}
