import { publication } from '../utils/publication'
export default defineEventHandler(async event => {
  const { store, origin } = await publication(event,true)
  setHeader(event,'Content-Type','text/plain; charset=utf-8')
  const training = store.seo_training === 'disallow' ? 'User-agent: GPTBot\nDisallow: /\n\n' : ''
  return 'User-agent: *\nAllow: /\nDisallow: /api/\n\n' + training + 'Sitemap: ' + origin + '/sitemap.xml\n'
})
