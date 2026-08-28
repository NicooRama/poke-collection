import {GuardedRoute} from '@consus/react-ui';
import {GameDexPage} from './GameDexPage';

const baseUrl = `/juegos`;

export const gameRoutes = (isLoggedIn: boolean) => {
    const key = (index: number) => `GameRoute-${index}`;

    return [
        // La version va en la url para que el juego elegido sobreviva al refresh
        // y se pueda compartir el link.
        <GuardedRoute key={key(1)} exact path={[baseUrl, `${baseUrl}/:version`]} isLoggedIn={isLoggedIn}
                      component={GameDexPage}/>,
    ];
};
