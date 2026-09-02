import type {NavigateFunction, NavigateOptions, To} from 'react-router-dom';

/**
 * Puente para navegar fuera de React.
 *
 * Hasta react-router v5 la app creaba su propio `createBrowserHistory()` y se lo
 * pasaba a `<Router history={...}>`, así que cualquier módulo (acciones de redux,
 * servicios) podía importar el singleton y navegar. En v7 el `history` es interno
 * al router y esa prop ya no existe: la única forma soportada de navegar es
 * `useNavigate()`, que es un hook.
 *
 * `<NavigationBridge/>` registra acá el `navigate` del router, y este objeto
 * mantiene la misma superficie (`push`/`replace`) que usaban los ~15 call sites,
 * para no tener que convertirlos todos en componentes.
 */
let navigateRef: NavigateFunction | null = null;

export const registerNavigate = (navigate: NavigateFunction) => {
    navigateRef = navigate;
};

const run = (to: To, options?: NavigateOptions) => {
    if (!navigateRef) {
        // Sólo puede pasar si algo navega antes de que monte el árbol de React.
        console.warn('[history] navigate() todavía no está disponible; se ignora la navegación a', to);
        return;
    }
    navigateRef(to, options);
};

export const history = {
    push: (to: To, state?: unknown) => run(to, {state}),
    replace: (to: To, state?: unknown) => run(to, {replace: true, state}),
    go: (delta: number) => navigateRef?.(delta),
    goBack: () => navigateRef?.(-1),
    goForward: () => navigateRef?.(1),
};
