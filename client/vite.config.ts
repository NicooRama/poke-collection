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

/**
 * `@consus/react-forms@5.0.0` importa de `@consus/react-ui` nueve componentes
 * que 5.0.8 borró. Con ESM eso rompe el build de rollup, no el runtime.
 *
 * Este plugin redirige `@consus/react-ui` al módulo de compatibilidad SOLO
 * cuando quien importa está dentro de react-forms; la app sigue viendo la
 * librería real. Ver `src/lib/@consus/react-ui/legacy/react-forms-compat.ts`.
 *
 * Se borra cuando salga un react-forms compilado contra 5.0.8.
 */
const reactFormsCompat = () => {
  const compat = fileURLToPath(
    new URL('./src/lib/@consus/react-ui/legacy/react-forms-compat.ts', import.meta.url),
  );

  return {
    name: 'consus-react-forms-compat',
    enforce: 'pre' as const,
    resolveId(source: string, importer?: string) {
      if (source !== '@consus/react-ui' || !importer) return null;
      // Normalizado a `/` porque en Windows el importer llega con backslashes.
      if (!importer.replace(/\\/g, '/').includes('/@consus/react-forms/')) return null;
      return compat;
    },
  };
};

// https://vitejs.dev/config/
export default defineConfig({
  base: `${basename}/`,
  plugins: [reactFormsCompat(), react(), VitePWA(manifestForPlugin)],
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
  optimizeDeps: {
    /*
     * El pre-bundler de dev usa esbuild y resuelve por su cuenta, sin pasar por
     * el `resolveId` de los plugins: sin esto, `reactFormsCompat` no lo alcanza
     * y el server arranca con un error por cada componente que react-forms
     * importa y ya no existe. Excluida, la dependencia va por el pipeline normal
     * de Vite, que sí ejecuta el plugin.
     */
    exclude: ['@consus/react-forms'],
    /*
     * `validator` es CommonJS y sólo entra por react-forms. Excluida la librería,
     * su dependencia dejaba de pre-bundlearse y llegaba al navegador como CJS
     * crudo: "does not provide an export named 'default'". Pedirla explícito la
     * convierte igual, sin volver a meter a react-forms en el optimizador.
     */
    include: ['validator'],
  },
  build: {
    outDir: './build'
  },
  server: {
    proxy: {
      /*
       * La barra final NO es cosmética: la clave del proxy es un PREFIJO, así que
       * sin ella `/poke-collection/api-keys` —la pantalla de API keys— también
       * entraba y se iba al backend en vez de servir la SPA. Abrir esa URL en
       * dev devolvía un error de red en lugar de la pantalla.
       */
      [`${basename}/api/`]: {
        target: "http://localhost:4000",
        changeOrigin: true,
        secure: false,
      }
    }
  },
})
