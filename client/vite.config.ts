import { defineConfig } from 'vite'
import {VitePWA, VitePWAOptions} from "vite-plugin-pwa";
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url';

const basename = '/poke-collection';

const manifestForPlugin: Partial<VitePWAOptions> = {
  registerType: "prompt",
  includeAssets: ["favicon.ico", "apple-touch-icon.png", "masked-icon.svg"],
  manifest: {
    name: "PokeCollection",
    short_name: "PokeCollection",
    description: "",
    icons: [
      {
        "src": `${basename}/icons/manifest-icon-192.maskable.png`,
        "sizes": "192x192",
        "type": "image/png",
        "purpose": "any"
      },
      {
        "src": `${basename}/icons/manifest-icon-192.maskable.png`,
        "sizes": "192x192",
        "type": "image/png",
        "purpose": "maskable"
      },
      {
        "src": `${basename}/icons/manifest-icon-512.maskable.png`,
        "sizes": "512x512",
        "type": "image/png",
        "purpose": "any"
      },
      {
        "src": `${basename}/icons/manifest-icon-512.maskable.png`,
        "sizes": "512x512",
        "type": "image/png",
        "purpose": "maskable"
      }
    ],
    theme_color: "transparent",
    background_color: "#e8ebf2",
    display: "standalone",
    scope: basename,
    start_url: basename,
    orientation: "portrait",
  },
};

// https://vitejs.dev/config/
export default defineConfig({
  base: `${basename}/`,
  plugins: [react(), VitePWA(manifestForPlugin)],
  resolve: {
    alias: [
      // Ver src/shims/react-paginate.ts: arregla la interop CJS que rompe las
      // listas paginadas en dev. El `find` es exacto para que el import profundo
      // del shim no vuelva a entrar acá.
      {
        find: /^react-paginate$/,
        replacement: fileURLToPath(new URL('./src/shims/react-paginate.ts', import.meta.url)),
      },
    ],
  },
  build: {
    outDir: './build'
  },
  server: {
    proxy: {
      [`${basename}/api`]: {
        target: "http://localhost:4000",
        changeOrigin: true,
        secure: false,
      }
    }
  },
})
