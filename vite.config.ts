import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages project sites are served from /<repository-name>/.
// Local development keeps the normal root path.
const repositoryName = process.env.GITHUB_REPOSITORY?.split('/')[1]

const base = process.env.GITHUB_ACTIONS === 'true' && repositoryName
  ? `/${repositoryName}/`
  : '/'

export default defineConfig({
  base,
  plugins: [react()],
  server: { host: '0.0.0.0' },
})
