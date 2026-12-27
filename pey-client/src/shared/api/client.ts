import axios from 'axios'
import { getAccessToken } from './session'

// The only place that knows how to reach the API; features import this instead of axios itself.
// baseURL has no host on purpose: the request goes to the page's own address and the Vite proxy
// forwards it (see vite.config.ts).
export const api = axios.create({ baseURL: '/api' })

// Runs before every request. Public pages get the token too: the API shows a draft to its owner,
// and it can only know who that is from the token.
api.interceptors.request.use(async (config) => {
  const accessToken = await getAccessToken()

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})
