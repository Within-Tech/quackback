export function matchesCollection(guide: { slug: string; alsoIn?: string[] }, slug?: string) {
  return !!slug && (guide.slug === slug || !!guide.alsoIn?.includes(slug))
}
