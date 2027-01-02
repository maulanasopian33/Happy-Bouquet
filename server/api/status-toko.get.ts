import { storeGate } from '../utils/storeGate'
export default defineEventHandler(event => {
  setHeader(event, 'Cache-Control', 'private, no-store')
  return storeGate(event)
})
