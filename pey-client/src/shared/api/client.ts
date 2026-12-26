import axios from 'axios'

// The only place that knows how to reach the API; features import this instead of axios itself.
// When login arrives, adding the token and refreshing it will be written here once, for every request.
// baseURL has no host on purpose: the request goes to the page's own address and the Vite proxy
// forwards it (see vite.config.ts).
export const api = axios.create({ baseURL: '/api' })
