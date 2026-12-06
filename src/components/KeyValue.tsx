import styles from './KeyValue.module.css'

interface Props {
  rows: ReadonlyArray<readonly [string, string]>
}

export default function KeyValue({ rows }: Props) {
  return (
    <dl className={styles.kv}>
      {rows.map(([label, value]) => (
        <div key={label} className={styles.row}>
          <dt className={styles.label}>{label}</dt>
          <dd className={styles.value}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
