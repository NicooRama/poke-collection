import React from 'react';
import {Switch} from "react-router-dom";
import {HomePage} from "./home/HomePage";
import {ProvidersPage} from "./providers/ProvidersPage";
import {GuardedRoute} from "./shared/components/guarded-route/GuardedRoute";
import {useLoggedIn} from "./authentication/authentication.hooks";
import {authenticationRoutes} from "./authentication/authentication.routes";

export const Routes = () => {
    const isLoggedIn = useLoggedIn();

    return (
        <main>
            <Switch>
                <GuardedRoute exact path={['', '/']} isLoggedIn={isLoggedIn} component={HomePage}/>
                <GuardedRoute exact path={['/proveedores']} isLoggedIn={isLoggedIn} component={ProvidersPage}/>
                {authenticationRoutes()}
            </Switch>
        </main>
    )
}
