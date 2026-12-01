import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'
import { DOSSIERS, ROUTE_SUMMARIES } from './data/dossiers'

export interface PrerenderMeta {
  route: string
  title: string
  description: string
  canonical: string
  ogType: 'website' | 'article'
}

const SITE_ORIGIN = 'https://fishka.ai'
const HOME_TITLE = 'fishka.ai — Editorial Dossier'
const HOME_DESCRIPTION =
  'fishka.ai — How you like to AI should be a configuration, not an ultimatum. Thinking, lab investigations, and local-first systems.'

export function getPrerenderRoutes(): string[] {
  return ['/', ...Object.keys(DOSSIERS)]
}

export function getRouteMeta(route: string): PrerenderMeta {
  if (route === '/') {
    return {
      route: '/',
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      canonical: `${SITE_ORIGIN}/`,
      ogType: 'website',
    }
  }

  const dossier = DOSSIERS[route]
  const summary = ROUTE_SUMMARIES[route]
  const title = dossier ? `${dossier.title} — fishka.ai` : HOME_TITLE
  const description =
    summary?.desc ??
    (dossier && 'subtitle' in dossier
      ? dossier.subtitle
      : dossier?.pillar ?? HOME_DESCRIPTION)

  return {
    route,
    title,
    description,
    canonical: `${SITE_ORIGIN}${route}`,
    ogType: 'article',
  }
}

export function renderRoute(route: string): { html: string; meta: PrerenderMeta } {
  const html = renderToString(
    <StrictMode>
      <App initialRoute={route} />
    </StrictMode>,
  )
  return { html, meta: getRouteMeta(route) }
}
