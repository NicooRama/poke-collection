import { defineConfig } from 'vite'
import {VitePWA, VitePWAOptions} from "vite-plugin-pwa";
import react from '@vitejs/plugin-react'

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
        "src": "/icons/android-icon-36x36.png",
        "sizes": "36x36",
        "type": "image/png",
        "density": "0.75"
      },
      {
        "src": "/icons/android-icon-48x48.png",
        "sizes": "48x48",
        "type": "image/png",
        "density": "1.0"
      },
      {
        "src": "/icons/android-icon-72x72.png",
        "sizes": "72x72",
        "type": "image/png",
        "density": "1.5"
      },
      {
        "src": "/icons/android-icon-96x96.png",
        "sizes": "96x96",
        "type": "image/png",
        "density": "2.0"
      },
      {
        "src": "/icons/android-icon-144x144.png",
        "sizes": "144x144",
        "type": "image/png",
        "density": "3.0"
      },
      {
        "src": "/icons/android-icon-192x192.png",
        "sizes": "192x192",
        "type": "image/png",
        "density": "4.0"
      }
    ],
    theme_color: "#171717",
    background_color: "#e8ebf2",
    display: "standalone",
    scope: "/",
    start_url: "/",
    orientation: "portrait",
  },
};

// https://vitejs.dev/config/
export default defineConfig({
  base: `${basename}/`,
  plugins: [react(), VitePWA(manifestForPlugin)],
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
