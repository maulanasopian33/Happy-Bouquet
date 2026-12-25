export interface Promo {
  id: string
  name: string
  code: string
  startDate: string
  endDate: string
  status: string
  minOrderAmount: number | string
}

export function activePromos(promos: Promo[], now: number) {
  return promos.filter(
    (p) => p.status === 'active' && p.code && Date.parse(p.startDate) <= now && now < Date.parse(p.endDate)
  )
}

export function usePromos() {
  const config = useRuntimeConfig()
  const { notify } = useNotice()
  const { data, error, status, refresh } = useFetch<{ data: Promo[] }>(config.public.apiUrl + '/promos', {
    key: 'store-promos',
  })
  const now = useState('promo-time', () => Date.now())
  let timer: ReturnType<typeof setInterval>
  onMounted(() => {
    now.value = Date.now()
    timer = setInterval(() => {
      now.value = Date.now()
    }, 30000)
  })
  onBeforeUnmount(() => clearInterval(timer))
  const promos = computed(() => activePromos(data.value?.data || [], now.value))
  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      notify('Kode promo berhasil disalin.')
    } catch {
      notify('Salin kode ini secara manual • ' + code)
    }
  }
  return { promos, error, status, refresh, copyCode }
}
