import { publication, xml } from '../utils/publication'
export default defineEventHandler(async event => {
  const { entries } = await publication(event)
  setHeader(event,'Content-Type','application/xml; charset=utf-8')
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
    + entries.map(item => '<url><loc>' + xml(item.url) + '</loc>'
      + (item.lastmod ? '<lastmod>' + item.lastmod + '</lastmod>' : '')
      + (item.image ? '<image:image><image:loc>' + xml(item.image) + '</image:loc></image:image>' : '')
      + '</url>').join('\n') + '\n</urlset>'
})
