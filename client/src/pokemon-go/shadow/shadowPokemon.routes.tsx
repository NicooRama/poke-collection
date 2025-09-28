import { GuardedRoute } from '@consus/react-ui';
import { ShadowPokemonListPage } from './ShadowPokemonListPage';
import { ShadowPokemonFormPage } from './ShadowPokemonFormPage';

const baseUrl = `/go/shadow`;

export const shadowPokemonRoutes = (isLoggedIn: boolean) => {
    const key = (index: number) => `ShadowPokemonRoute-${index}`;

    return [
        <GuardedRoute key={key(1)} exact path={`${baseUrl}`} isLoggedIn={isLoggedIn} component={ShadowPokemonListPage} />,
        <GuardedRoute key={key(2)} exact path={`${baseUrl}/nuevo`} isLoggedIn={isLoggedIn} component={ShadowPokemonFormPage} />,
        // Edit page route could be added here later
    ];
};
