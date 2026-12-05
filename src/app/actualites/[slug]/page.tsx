import Navigation from '@/components/Navigation'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { client } from '@/sanity/client'
import { ACTUALITE_BY_SLUG_QUERY } from '@/sanity/queries'
import { formatActualiteDate } from '@/components/ActualiteCard'
import { getLinkPreview, getLinkDomain, type LinkPreview } from '@/lib/linkPreview'
import type { Metadata } from 'next'

interface Actualite {
  _id: string
  titre: string
  slug?: { current?: string }
  date: string
  categorie?: string
  extrait?: string
  imagePrincipale?: { asset?: { url?: string } }
  miseEnAvant?: boolean
  lien?: string
  sections?: {
    titre?: string
    texte?: string
    image?: { asset?: { url?: string } }
    lien?: string
  }[]
}

interface PageProps {
  params: Promise<{ slug: string }>
}

async function getActualite(slug: string): Promise<Actualite | null> {
  return client.fetch(ACTUALITE_BY_SLUG_QUERY, { slug })
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const actualite = await getActualite(slug)
  if (!actualite) {
    return { title: 'Actualité introuvable' }
  }
  return {
    title: `${actualite.titre} - Actualités`,
    description: actualite.extrait || actualite.titre,
    openGraph: {
      title: `${actualite.titre} | SenCamCong`,
      description: actualite.extrait,
      images: actualite.imagePrincipale?.asset?.url ? [{ url: actualite.imagePrincipale.asset.url }] : undefined,
    },
  }
}

const categorieLabels: Record<string, string> = {
  'actualite': 'Actualité',
  'communique': 'Communiqué',
  'musique': 'Musique',
  'concert': 'Concert',
  'evenement': 'Événement',
}

export default async function ActualiteDetailPage({ params }: PageProps) {
  const { slug } = await params
  const actualite = await getActualite(slug)

  if (!actualite) {
    notFound()
  }

  const linkPreview: LinkPreview | null = actualite.lien ? await getLinkPreview(actualite.lien) : null

  return (
    <div className="bg-black min-h-screen">
      <Navigation />
      <main className="pt-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto pb-24">
        <div className="mb-8">
          <Link href="/actualites" className="text-gray-400 hover:text-white transition-colors">
            Retour aux actualités
          </Link>
        </div>

        <div className="mb-12">
          <div className="flex gap-2 mb-6">
            <div className="w-12 h-1 bg-green-500"></div>
            <div className="w-12 h-1 bg-yellow-500"></div>
            <div className="w-12 h-1 bg-red-500"></div>
          </div>
          {actualite.categorie && (
            <span className="text-green-500 text-sm font-semibold uppercase tracking-wider mb-2 block">
              {categorieLabels[actualite.categorie] || actualite.categorie}
            </span>
          )}
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{actualite.titre}</h1>
          <p className="text-xl text-gray-300">{formatActualiteDate(actualite.date)}</p>
        </div>

        <div className="space-y-8">
          {actualite.imagePrincipale?.asset?.url && (
            <div className="aspect-video bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-2xl relative overflow-hidden">
              <Image
                src={actualite.imagePrincipale.asset.url}
                alt={actualite.titre}
                fill
                className="object-cover"
                sizes="(max-width: 896px) 100vw, 896px"
                priority
              />
            </div>
          )}

          {actualite.extrait && (
            <p className="text-xl text-gray-300 leading-relaxed border-l-4 border-green-500 pl-6">
              {actualite.extrait}
            </p>
          )}

          {actualite.sections && actualite.sections.length > 0 ? (
            actualite.sections.map((section, index) => (
              <div key={index} className="space-y-6">
                {section.titre && (
                  <h2 className="text-2xl font-bold text-white">{section.titre}</h2>
                )}
                {section.texte && (
                  <div className="text-gray-300 leading-relaxed whitespace-pre-line">{section.texte}</div>
                )}
                {section.image?.asset?.url && (
                  <div className="aspect-video bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-2xl relative overflow-hidden">
                    <Image
                      src={section.image.asset.url}
                      alt={section.titre || actualite.titre}
                      fill
                      className="object-cover"
                      sizes="(max-width: 896px) 100vw, 896px"
                    />
                  </div>
                )}
                {section.lien && (
                  <a
                    href={section.lien}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 bg-zinc-900 border border-zinc-800 rounded-full text-white hover:border-green-500 hover:text-green-500 transition-all duration-300"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    {getLinkDomain(section.lien)}
                  </a>
                )}
              </div>
            ))
          ) : (
            !actualite.extrait && (
              <p className="text-gray-400">Aucun contenu supplémentaire pour cette actualité.</p>
            )
          )}

          {actualite.lien && (
            <div>
              <h2 className="text-2xl font-bold text-white mb-4">À découvrir</h2>
              <a
                href={actualite.lien}
                target="_blank"
                rel="noopener noreferrer"
                className="block bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-green-500 transition-all duration-300 group"
              >
                {linkPreview?.image && (
                  <div className="aspect-video relative overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={linkPreview.image}
                      alt={linkPreview.title || actualite.lien}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-6">
                  <p className="text-green-500 text-sm font-semibold uppercase tracking-wider mb-1">
                    {linkPreview?.siteName || getLinkDomain(actualite.lien)}
                  </p>
                  <h3 className="text-xl font-bold text-white group-hover:text-green-500 transition-colors duration-300 mb-2">
                    {linkPreview?.title || actualite.lien}
                  </h3>
                  {linkPreview?.description && (
                    <p className="text-gray-400 text-sm line-clamp-2">{linkPreview.description}</p>
                  )}
                  {!linkPreview && (
                    <p className="text-gray-400 text-sm break-all">{actualite.lien}</p>
                  )}
                </div>
              </a>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export const revalidate = 60
