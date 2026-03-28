import { GuardedRoute } from '@consus/react-ui';
import { PokemonFormListPage } from './PokemonFormListPage';
import { PokemonFormFormPage } from './PokemonFormFormPage';

const baseUrl = `/pokemon-forms`;

export const pokemonFormRoutes = (isLoggedIn: boolean) => {
    const key = (index: number) => `PokemonFormRoute-${index}`;

    return [
        <GuardedRoute key={key(1)} exact path={`${baseUrl}`} isLoggedIn={isLoggedIn} component={PokemonFormListPage} />,
        <GuardedRoute key={key(2)} exact path={`${baseUrl}/nuevo`} isLoggedIn={isLoggedIn} component={PokemonFormFormPage} />,
        <GuardedRoute key={key(3)} exact path={`${baseUrl}/:id/editar`} isLoggedIn={isLoggedIn} component={PokemonFormFormPage} />,
    ];
};
