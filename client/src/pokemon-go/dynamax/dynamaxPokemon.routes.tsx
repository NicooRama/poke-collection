import { GuardedRoute } from '@consus/react-ui';
import { DynamaxPokemonListPage } from './DynamaxPokemonListPage';
import { DynamaxPokemonFormPage } from './DynamaxPokemonFormPage';

const baseUrl = `/go/dynamax`;

export const dynamaxPokemonRoutes = (isLoggedIn: boolean) => {
    const key = (index: number) => `DynamaxPokemonRoute-${index}`;

    return [
        <GuardedRoute key={key(1)} exact path={`${baseUrl}`} isLoggedIn={isLoggedIn} component={DynamaxPokemonListPage} />,
        <GuardedRoute key={key(2)} exact path={`${baseUrl}/nuevo`} isLoggedIn={isLoggedIn} component={DynamaxPokemonFormPage} />,
        // Edit page route could be added here later
    ];
}; 