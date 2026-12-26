import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // The page (localhost:5173) and the API (localhost:7185) are different origins, so the browser
    // would not let the page read the API's answers (CORS). With the proxy the browser only talks to
    // 5173, and Vite forwards every path that starts with /api. Development only: this block has no
    // effect on "npm run build".
    proxy: {
      '/api': {
        target: 'https://localhost:7185',
        // Send "localhost:7185" as the Host header instead of "localhost:5173".
        changeOrigin: true,
        // The .NET development certificate is self-signed and Node doesn't trust it.
        secure: false,
      },
    },
  },
})
