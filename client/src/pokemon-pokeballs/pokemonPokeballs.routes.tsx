import { GuardedRoute } from '@consus/react-ui';
import { PokemonPokeballsPage } from './PokemonPokeballsPage';

export const pokemonPokeballsRoutes = (isLoggedIn: boolean, { initialized, loading }: any) => {
  const key = (index: number) => `pokemonPokeballsRoute-${index}`;

  const additionalProps = {
    initialized: { initialized, loading },
    validateInitialized: true,
  };

  return [
    <GuardedRoute
      exact
      key={key(1)}
      path="/pokemon-pokeballs"
      isLoggedIn={isLoggedIn}
      component={PokemonPokeballsPage}
      {...additionalProps}
    />,
  ];
};
