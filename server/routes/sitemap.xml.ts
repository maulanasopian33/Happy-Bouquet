import { publication, xml } from '../utils/publication'
export default defineEventHandler(async event => {
  const { entries,origin } = await publication(event)
  setHeader(event,'Content-Type','application/xml; charset=utf-8')
  const size=10000
  const count=Math.ceil(entries.length/size)
  const page=getQuery(event).page
  if (page==null && count>1) {
    return '<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+
      Array.from({length:count},(_,i)=>'<sitemap><loc>'+xml(origin+'/sitemap.xml?page='+(i+1))+'</loc></sitemap>').join('\n')+'</sitemapindex>'
  }
  if(page!=null && (typeof page!=='string'||!(/^[1-9]\d*$/.test(page))||Number(page)>count))
    throw createError({statusCode:404,statusMessage:'Sitemap tidak ditemukan'})
  const offset=(Number(page||1)-1)*size
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
    + entries.slice(offset,offset+size).map(item => '<url><loc>' + xml(item.url) + '</loc>'
      + (item.lastmod ? '<lastmod>' + item.lastmod + '</lastmod>' : '')
      + (item.image ? '<image:image><image:loc>' + xml(item.image) + '</image:loc></image:image>' : '')
      + '</url>').join('\n') + '\n</urlset>'
})
