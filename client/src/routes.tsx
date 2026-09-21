import {Navigate, Route, Routes as RouterRoutes} from 'react-router-dom';
import {HomePage} from './home/HomePage';
import {useLoggedIn} from './authentication/authentication.hooks';
import {authenticationRoutes} from './authentication/authentication.routes';
import {generationRoutes} from './generations/generation.routes';
import {contactRoutes} from './contact/contact.routes';
import {pokeballRoutes} from './pokeballs/pokeball.routes';
import {pokemonPokeballsRoutes} from './pokemon-pokeballs/pokemonPokeballs.routes';
import {pokemonOverviewRoutes} from './pokemon-overview/pokemonOverview.routes';
import {collectionRoutes} from './collections/collection.routes';
import {RecommendedSitesPage} from './pokemon-go/recommended-sites/RecommendedSitesPage';
import {useRouteNames} from './core/hooks/useRouteNames';
import {PokemonFilterBuilderPage} from './go-filter-builder/PokemonFilterBuilderPage/PokemonFilterBuilderPage';
import {FriendFilterBuilderPage} from './go-filter-builder/FriendFilterBuilderPage/FriendFilterBuilderPage';
import {eventChecklistRoutes} from './pokemon-go/events/eventChecklists/eventChecklist.routes';
import {pokedexRoutes} from './pokedexs/pokedex.routes';
import {dynamaxPokemonRoutes} from './pokemon-go/dynamax/dynamaxPokemon.routes';
import {shadowPokemonRoutes} from './pokemon-go/shadow/shadowPokemon.routes';
import {pokemonFormRoutes} from './pokemon-form/pokemonForm.routes';
import {tomyVariantRoutes} from './tomy-variants/tomyVariant.routes';
import {apiKeyRoutes} from './api-keys/apiKey.routes';
import {gameRoutes} from './games/game.routes';
import {guardedRoutes, publicRoutes} from './core/routing/route.utils';
import styles from './routes.module.css';

export const Routes = () => {
    const isLoggedIn = useLoggedIn();
    const {go} = useRouteNames();

    return (
        <main className={styles.main}>
            <RouterRoutes>
                {collectionRoutes(isLoggedIn)}
                {guardedRoutes('home', '/pokes', isLoggedIn, HomePage)}
                {publicRoutes('go-recommendedSites', go.recommendedSites, RecommendedSitesPage)}
                {publicRoutes('go-pokemonFilters', ['/poke-collection', '/', go.pokemonFilters], PokemonFilterBuilderPage)}
                {publicRoutes('go-friendFilters', go.friendFilters, FriendFilterBuilderPage)}
                {pokedexRoutes()}
                {eventChecklistRoutes(isLoggedIn)}
                {authenticationRoutes()}
                {generationRoutes(isLoggedIn)}
                {contactRoutes()}
                {pokeballRoutes(isLoggedIn)}
                {pokemonPokeballsRoutes()}
                {pokemonOverviewRoutes()}
                {dynamaxPokemonRoutes(isLoggedIn)}
                {shadowPokemonRoutes(isLoggedIn)}
                {pokemonFormRoutes(isLoggedIn)}
                {tomyVariantRoutes(isLoggedIn)}
                {apiKeyRoutes(isLoggedIn)}
                {gameRoutes()}
                <Route path="*" element={<Navigate to={go.pokemonFilters} replace />} />
            </RouterRoutes>
        </main>
    );
};
