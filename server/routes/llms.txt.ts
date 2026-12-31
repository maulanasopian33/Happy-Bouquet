import { llms } from '../utils/publication'
export default defineEventHandler(event => llms(event,false))
