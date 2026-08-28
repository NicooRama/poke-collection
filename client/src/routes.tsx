import React from 'react';
import {Redirect, Route, Switch} from "react-router-dom";
import {HomePage} from "./home/HomePage";
import {ProvidersPage} from "./providers/ProvidersPage";
import {useLoggedIn} from "./authentication/authentication.hooks";
import {authenticationRoutes} from "./authentication/authentication.routes";
import {generationRoutes} from './generations/generation.routes';
import {contactRoutes} from "./contact/contact.routes";
import {useIsInitialized} from "./generations/generation.hooks";
import {providerRoutes} from "./providers/provider.routes";
import { pokeballRoutes } from './pokeballs/pokeball.routes';
import { pokemonPokeballsRoutes } from './pokemon-pokeballs/pokemonPokeballs.routes';
import {GuardedRoute} from '@consus/react-ui';
import {collectionRoutes} from "./collections/collection.routes";
import {RecommendedSitesPage} from "./pokemon-go/recommended-sites/RecommendedSitesPage";
import {BattleRankRequirementsPage} from "./pokemon-go/battle-rank-requirements-page/BattleRankRequirementsPage";
import {useRouteNames} from "./core/hooks/useRouteNames";
import {PokemonFilterBuilderPage} from "./go-filter-builder/PokemonFilterBuilderPage/PokemonFilterBuilderPage";
import {FriendFilterBuilderPage} from "./go-filter-builder/FriendFilterBuilderPage/FriendFilterBuilderPage";
import {PokemonGoPvpInfoPage} from "./pokemon-go/pvp/PokemonGoPvpInfoPage/PokemonGoPvpInfoPage";
import {EventChecklistListPage} from "./pokemon-go/events/eventChecklists/EventChecklistListPage";
import {eventChecklistRoutes} from "./pokemon-go/events/eventChecklists/eventChecklist.routes";
import {monthEventRoutes} from "./pokemon-go/events/monthEvents/monthEvent.routes";
import { pokedexRoutes } from './pokedexs/pokedex.routes';
import { dynamaxPokemonRoutes } from './pokemon-go/dynamax/dynamaxPokemon.routes';
import { shadowPokemonRoutes } from './pokemon-go/shadow/shadowPokemon.routes';
import { pokemonFormRoutes } from './pokemon-form/pokemonForm.routes';
import { tomyVariantRoutes } from './tomy-variants/tomyVariant.routes';
import { apiKeyRoutes } from './api-keys/apiKey.routes';
import { gameRoutes } from './games/game.routes';

export const Routes = () => {
    const isLoggedIn = useLoggedIn();
    const [initialized, loading] = useIsInitialized();
    const {go} = useRouteNames();

    return (
        <main>
            <Switch>
                {collectionRoutes(isLoggedIn)}
                <GuardedRoute exact path={['/pokes']} isLoggedIn={isLoggedIn}
                              validateInitialized={true}
                              initialized={{initialized, loading}}
                              component={HomePage}/>
                <GuardedRoute exact path={['/proveedores']}
                              isLoggedIn={isLoggedIn}
                              validateInitialized={true}
                              initialized={{initialized, loading}}
                              component={ProvidersPage}/>
                <Route exact path={[go.recommendedSites]} component={RecommendedSitesPage}/>
                <Route exact path={['/poke-collection','','/',go.pokemonFilters]} component={PokemonFilterBuilderPage}/>
                <Route exact path={[go.friendFilters]} component={FriendFilterBuilderPage}/>
                <Route exact path={[go.pvpRanksRequirements]} component={BattleRankRequirementsPage}/>
                <Route exact path={[go.pvpInfo]} component={PokemonGoPvpInfoPage}/>
                {pokedexRoutes()}
                {eventChecklistRoutes(isLoggedIn)}
                {monthEventRoutes(isLoggedIn)}
                {authenticationRoutes()}
                {generationRoutes(isLoggedIn)}
                {contactRoutes()}
                {providerRoutes(isLoggedIn, {initialized, loading})}
                {pokeballRoutes(isLoggedIn, {initialized, loading})}
                {pokemonPokeballsRoutes(isLoggedIn, {initialized, loading})}
                {dynamaxPokemonRoutes(isLoggedIn)}
                {shadowPokemonRoutes(isLoggedIn)}
                {pokemonFormRoutes(isLoggedIn)}
                {tomyVariantRoutes(isLoggedIn)}
                {apiKeyRoutes(isLoggedIn)}
                {gameRoutes(isLoggedIn)}
                <Redirect to={go.pvpInfo} />
            </Switch>
        </main>
    )
}
