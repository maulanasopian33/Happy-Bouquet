export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()

  if (!import.meta.env.PROD || !['happybouquet.web.id','www.happybouquet.web.id'].includes(location.hostname)
    || !/^G-[A-Z0-9]+$/.test(config.public.gaId)) return

  // Inject GA script
  const script1 = document.createElement('script')
  script1.async = true
  script1.referrerPolicy = 'no-referrer'
  script1.src = `https://www.googletagmanager.com/gtag/js?id=${config.public.gaId}`
  document.head.appendChild(script1)

  const script2 = document.createElement('script')
  script2.innerHTML = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${config.public.gaId}', { send_page_view: false, page_location: location.origin + location.pathname, page_referrer: '' });
  `
  document.head.appendChild(script2)
})
