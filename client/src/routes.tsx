import {Navigate, Route, Routes as RouterRoutes} from 'react-router-dom';
import {HomePage} from './home/HomePage';
import {useLoggedIn} from './authentication/authentication.hooks';
import {authenticationRoutes} from './authentication/authentication.routes';
import {generationRoutes} from './generations/generation.routes';
import {contactRoutes} from './contact/contact.routes';
import {providerRoutes} from './providers/provider.routes';
import {pokeballRoutes} from './pokeballs/pokeball.routes';
import {pokemonPokeballsRoutes} from './pokemon-pokeballs/pokemonPokeballs.routes';
import {collectionRoutes} from './collections/collection.routes';
import {RecommendedSitesPage} from './pokemon-go/recommended-sites/RecommendedSitesPage';
import {BattleRankRequirementsPage} from './pokemon-go/battle-rank-requirements-page/BattleRankRequirementsPage';
import {useRouteNames} from './core/hooks/useRouteNames';
import {PokemonFilterBuilderPage} from './go-filter-builder/PokemonFilterBuilderPage/PokemonFilterBuilderPage';
import {FriendFilterBuilderPage} from './go-filter-builder/FriendFilterBuilderPage/FriendFilterBuilderPage';
import {PokemonGoPvpInfoPage} from './pokemon-go/pvp/PokemonGoPvpInfoPage/PokemonGoPvpInfoPage';
import {eventChecklistRoutes} from './pokemon-go/events/eventChecklists/eventChecklist.routes';
import {monthEventRoutes} from './pokemon-go/events/monthEvents/monthEvent.routes';
import {pokedexRoutes} from './pokedexs/pokedex.routes';
import {dynamaxPokemonRoutes} from './pokemon-go/dynamax/dynamaxPokemon.routes';
import {shadowPokemonRoutes} from './pokemon-go/shadow/shadowPokemon.routes';
import {pokemonFormRoutes} from './pokemon-form/pokemonForm.routes';
import {tomyVariantRoutes} from './tomy-variants/tomyVariant.routes';
import {apiKeyRoutes} from './api-keys/apiKey.routes';
import {gameRoutes} from './games/game.routes';
import {guardedRoutes, publicRoutes} from './core/routing/route.utils';

export const Routes = () => {
    const isLoggedIn = useLoggedIn();
    const {go} = useRouteNames();

    return (
        <main>
            <RouterRoutes>
                {collectionRoutes(isLoggedIn)}
                {guardedRoutes('home', '/pokes', isLoggedIn, HomePage)}
                {publicRoutes('go-recommendedSites', go.recommendedSites, RecommendedSitesPage)}
                {publicRoutes('go-pokemonFilters', ['/poke-collection', '/', go.pokemonFilters], PokemonFilterBuilderPage)}
                {publicRoutes('go-friendFilters', go.friendFilters, FriendFilterBuilderPage)}
                {publicRoutes('go-pvpRanks', go.pvpRanksRequirements, BattleRankRequirementsPage)}
                {publicRoutes('go-pvpInfo', go.pvpInfo, PokemonGoPvpInfoPage)}
                {pokedexRoutes()}
                {eventChecklistRoutes(isLoggedIn)}
                {monthEventRoutes(isLoggedIn)}
                {authenticationRoutes()}
                {generationRoutes(isLoggedIn)}
                {contactRoutes()}
                {providerRoutes(isLoggedIn)}
                {pokeballRoutes(isLoggedIn)}
                {pokemonPokeballsRoutes(isLoggedIn)}
                {dynamaxPokemonRoutes(isLoggedIn)}
                {shadowPokemonRoutes(isLoggedIn)}
                {pokemonFormRoutes(isLoggedIn)}
                {tomyVariantRoutes(isLoggedIn)}
                {apiKeyRoutes(isLoggedIn)}
                {gameRoutes()}
                <Route path="*" element={<Navigate to={go.pvpInfo} replace />} />
            </RouterRoutes>
        </main>
    );
};
