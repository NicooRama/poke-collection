import type {ComponentType, ReactElement} from 'react';
import {Route} from 'react-router-dom';
import {GuardedRoute} from '@consus/react-ui';

/**
 * Helpers para declarar rutas con react-router v7.
 *
 * Dos cosas cambiaron respecto de v5 y se absorben acá en vez de repetirse en los
 * ~16 archivos `*.routes.tsx`:
 *
 * 1. `path` ya no acepta un array. v7 quiere un `<Route>` por patrón, así que
 *    estos helpers expanden el array ellos mismos.
 * 2. `exact` desapareció porque v7 ya matchea exacto salvo que el patrón termine
 *    en `/*`. Todas las rutas de la app eran `exact`, así que simplemente se cae.
 *
 * Devuelven arrays de `<Route>` reales — y no un componente wrapper — porque
 * `<Routes>` inspecciona el tipo de sus hijos y sólo acepta `Route` o `Fragment`.
 */
type Paths = string | string[];
type AnyComponent = ComponentType<any>;

const toPaths = (path: Paths): string[] => (Array.isArray(path) ? path : [path]);

/** Ruta pública. Equivale al viejo `<Route exact path component/>`. */
export const publicRoutes = (
    key: string,
    path: Paths,
    component: AnyComponent,
    componentProps?: Record<string, unknown>,
): ReactElement[] => {
    const Component = component;
    return toPaths(path).map((p, i) => (
        <Route key={`${key}-${i}`} path={p} element={<Component {...componentProps} />} />
    ));
};

/** Ruta protegida. Equivale al viejo `<GuardedRoute exact path isLoggedIn component/>`. */
export const guardedRoutes = (
    key: string,
    path: Paths,
    isLoggedIn: boolean,
    component: AnyComponent,
    componentProps?: Record<string, unknown>,
): ReactElement[] =>
    toPaths(path).map((p, i) => (
        <Route
            key={`${key}-${i}`}
            path={p}
            element={
                <GuardedRoute
                    isLoggedIn={isLoggedIn}
                    component={component as ComponentType<Record<string, unknown>>}
                    componentProps={componentProps}
                />
            }
        />
    ));
