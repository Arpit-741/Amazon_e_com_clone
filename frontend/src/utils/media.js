// Resolve project-root media through Vite so the same URLs work in dev and in dist.
const mediaUrls = import.meta.glob([
  '/resourse/Hero/*.{avif,jpg,jpeg,png}',
  '!/resourse/Hero/Screenshot*',
  '/resourse/Amazon.com-candidates/*.{avif,jpg,jpeg,png}',
  '/resourse/Videos/*.mp4',
  "/resourse/Today's Deal/*.{avif,jpg,jpeg,png}",
  "/resourse/Today's Deal/Bazzar Page/*.{avif,jpg,jpeg,png}",
], {
  eager: true,
  import: 'default',
  query: '?url',
})

export function getMediaUrl(relativePath) {
  const normalizedPath = relativePath.replaceAll('\\', '/')
  const key = `/resourse/${normalizedPath}`
  return mediaUrls[key] ?? ''
}
