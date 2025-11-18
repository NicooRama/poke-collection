import { GuardedRoute } from '@consus/react-ui';
import { PokeballsPage } from './PokeballsPage';

export const pokeballRoutes = (isLoggedIn: boolean, { initialized, loading }: any) => {
    const key = (index: number) => `pokeballRoute-${index}`;

    const additionalProps = {
        initialized: { initialized, loading },
        validateInitialized: true,
    };

    return [
        <GuardedRoute
            exact
            key={key(1)}
            path="/pokeballs"
            isLoggedIn={isLoggedIn}
            component={PokeballsPage}
            {...additionalProps}
        />,
        <GuardedRoute
            exact
            key={key(2)}
            path="/pokeballs/nuevo"
            isLoggedIn={isLoggedIn}
            component={PokeballsPage}
            componentProps={{ formView: true }}
            {...additionalProps}
        />,
        <GuardedRoute
            exact
            key={key(3)}
            path="/pokeballs/:id"
            isLoggedIn={isLoggedIn}
            component={PokeballsPage}
            {...additionalProps}
        />,
        <GuardedRoute
            exact
            key={key(4)}
            path="/pokeballs/:id/editar"
            isLoggedIn={isLoggedIn}
            component={PokeballsPage}
            componentProps={{ formView: true }}
            {...additionalProps}
        />,
    ];
};
