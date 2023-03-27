import React from 'react';
import {Redirect, Switch} from "react-router-dom";
import {HomePage} from "./home/HomePage";
import {ProvidersPage} from "./providers/ProvidersPage";
import {GuardedRoute} from "./shared/components/guarded-route/GuardedRoute";
import {useLoggedIn} from "./authentication/authentication.hooks";
import {authenticationRoutes} from "./authentication/authentication.routes";
import { generationRoutes } from './generations/generation.routes';
import {contactRoutes} from "./contact/contact.routes";
import {useIsInitialized} from "./generations/generation.hooks";
import {providerRoutes} from "./providers/provider.routes";

export const Routes = () => {
    const isLoggedIn = useLoggedIn();
    const [initialized, loading] = useIsInitialized();

    return (
        <main>
            <Switch>
                <GuardedRoute exact path={['', '/', '/pokes']} isLoggedIn={isLoggedIn}
                              validateInitialized={true}
                              initialized={{initialized, loading}}
                              component={HomePage}/>
                <GuardedRoute exact path={['/proveedores']}
                              isLoggedIn={isLoggedIn}
                              validateInitialized={true}
                              initialized={{initialized, loading}}
                              component={ProvidersPage}/>
                {authenticationRoutes()}
                {generationRoutes(isLoggedIn)}
                {contactRoutes()}
                {providerRoutes(isLoggedIn, {initialized, loading})}
                <Redirect to='/' />
            </Switch>
        </main>
    )
}
