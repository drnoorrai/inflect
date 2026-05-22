import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// For GitHub Pages project sites the base must match the repo name.
// Override at build time via:  BASE_PATH=/inflect/ npm run build
const base = process.env.BASE_PATH || '/inflect/';

export default defineConfig({
  plugins: [react()],
  base,
});
