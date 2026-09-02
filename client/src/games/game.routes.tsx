import {publicRoutes} from '../core/routing/route.utils';
import {GameDexPage} from './GameDexPage';
import {GameComparePage} from './GameComparePage';
import {COMPARE_URL} from './game.compare';

const baseUrl = `/juegos`;

// Las dos pantallas son públicas: sin sesión se ve el pokédex completo del
// juego y la comparación, sólo que sin los checks de progreso.
export const gameRoutes = () => [
    // Va antes que `:version` para dejar claro que `comparar` no es un juego;
    // react-router prioriza el segmento estático igual.
    ...publicRoutes('GameCompareRoute', COMPARE_URL, GameComparePage),
    // La version va en la url para que el juego elegido sobreviva al refresh
    // y se pueda compartir el link.
    ...publicRoutes('GameRoute-1', [baseUrl, `${baseUrl}/:version`], GameDexPage),
];
