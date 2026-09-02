import {publicRoutes} from '../core/routing/route.utils';
import {GameDexPage} from './GameDexPage';

const baseUrl = `/juegos`;

// La pantalla es pública: sin sesión se ve el pokédex completo del juego, sólo
// que sin los checks de progreso, que necesitan usuario.
export const gameRoutes = () => [
    // La version va en la url para que el juego elegido sobreviva al refresh
    // y se pueda compartir el link.
    ...publicRoutes('GameRoute-1', [baseUrl, `${baseUrl}/:version`], GameDexPage),
];
