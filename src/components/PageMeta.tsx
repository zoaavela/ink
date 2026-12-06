import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getPageMeta } from '@/lib/pageMeta'

/** Met à jour le titre et la description pendant la navigation côté client. */
export default function PageMeta() {
  const { pathname } = useLocation()
  useEffect(() => {
    const meta = getPageMeta(pathname)
    document.title = meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
  }, [pathname])
  return null
}
