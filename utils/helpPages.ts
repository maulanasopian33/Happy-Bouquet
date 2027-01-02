export const helpGroups = [
  {
    label: 'Bantuan pelanggan',
    pages: [
      { url: '/faq', title: 'Pertanyaan umum (FAQ)', icon: 'ph:question' },
      { url: '/shipping', title: 'Pengiriman', icon: 'ph:truck' },
      { url: '/returns', title: 'Pengembalian dan penggantian', icon: 'ph:package' },
    ],
  },
  {
    label: 'Ketentuan toko',
    pages: [
      { url: '/terms', title: 'Ketentuan layanan', icon: 'ph:file-text' },
      { url: '/privacy', title: 'Kebijakan privasi', icon: 'ph:shield-check' },
    ],
  },
]

export const isHelpPage = (path: string) =>
  helpGroups.some(group => group.pages.some(page => page.url === path.replace(/\/$/, '')))
