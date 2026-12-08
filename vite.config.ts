import { defineConfig } from 'vite';

// base: relativer Pfad, damit die Seite auch unter /zuse-z3/ auf GitHub Pages läuft
export default defineConfig({
  base: './',
  test: { globals: true },
});
