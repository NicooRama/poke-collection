/**
 * Interop de `react-paginate` para el pre-bundler de Vite 4.
 *
 * `react-paginate` es un UMD que expone `module.exports = {__esModule: true, default: Fn}`,
 * y `@consus/react-ui` lo consume con `import ReactPaginate from 'react-paginate'`
 * (lo usa `PaginationBar`, que es lo que renderiza `<List paginated/>`).
 *
 * Al pre-bundlear la librería, esbuild envuelve ese require con
 * `__toESM(require_react_paginate(), 1)`. Ese `1` es "modo Node", que ignora la
 * marca `__esModule` y deja el módulo entero como `default`. El import de arriba
 * termina recibiendo `{__esModule: true, default: Fn}` en vez de `Fn`, y React
 * tira "Element type is invalid ... but got: object". Rompe cualquier pantalla
 * con lista paginada (Proveedores, Pokeballs).
 *
 * Vite hace la interop bien en el *entry* de una dependencia optimizada, pero no
 * en los require transitivos de adentro del bundle, así que ni `optimizeDeps.include`
 * ni limpiar la caché alcanzan. `optimizeDeps.exclude` lo evita pero rompe los
 * named exports de `react-tiny-popover`, que también es CJS.
 *
 * Solo pasa en dev: el build de producción usa rollup, que sí respeta `__esModule`.
 *
 * El alias que apunta acá está en `vite.config.ts` y es exacto (`/^react-paginate$/`),
 * para que el import profundo de abajo no vuelva a caer en el shim.
 */
import * as reactPaginate from 'react-paginate/dist/react-paginate.js';

type Unwrappable = { default?: unknown };

/**
 * Según quién resuelva el módulo, el componente puede quedar en `mod`,
 * `mod.default` o `mod.default.default`. Se desenvuelve hasta encontrar la función.
 */
const unwrap = (mod: unknown): unknown => {
    let current = mod;
    while (current && typeof current === 'object' && 'default' in (current as Unwrappable)) {
        current = (current as Unwrappable).default;
    }
    return current;
};

export default unwrap(reactPaginate) as typeof import('react-paginate').default;
