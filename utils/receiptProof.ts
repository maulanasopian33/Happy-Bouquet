const key = 'happybouquet-order-proofs'
const retention = 7 * 86400000
type Proof = {number:string; token?:string; savedAt:number}

function read(storage:Storage) {
  const now = Date.now()
  const rows:Proof[] = JSON.parse(storage.getItem(key) || '[]')
  return rows.filter(p=>p.token && p.savedAt <= now && now - p.savedAt < retention)
}
export function rememberProof(storage:Storage, proof:Proof) {
  const rows = read(storage).filter(p=>p.number !== proof.number)
  storage.setItem(key, JSON.stringify([{number:proof.number,token:proof.token,savedAt:proof.savedAt},...rows].slice(0,20)))
}
export function findProof(number:string) {
  for (const type of ['localStorage','sessionStorage'] as const) {
    try {
      const storage = window[type]
      const rows = read(storage)
      storage.setItem(key,JSON.stringify(rows))
      const proof = rows.find(p=>p.number === number)
      if (proof) return proof.token
      const legacy = JSON.parse(storage.getItem('happybouquet-checkout-receipt') || '{}')
      if (legacy.number === number && Date.now()-legacy.savedAt < retention) return legacy.token
    } catch { /* Tanpa penyimpanan lokal, gunakan pelacakan umum. */ }
  }
}
