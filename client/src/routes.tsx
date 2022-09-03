import React from 'react';
import {Route, Switch} from "react-router-dom";
import {HomePage} from "./home/HomePage";
import {ProvidersPage} from "./providers/ProvidersPage";
import {getStoredApiKey} from "./authorization/authorization.service";
import {GuardedRoute} from "./shared/components/guarded-route/GuardedRoute";
import {AuthorizationPage} from "./authorization/AuthorizationPage";

export const Routes = () => {
    const isLoggedIn = !!getStoredApiKey();

    return (
        <main>
            <Switch>
                <GuardedRoute exact path={['', '/']} isLoggedIn={isLoggedIn} component={HomePage}/>
                <GuardedRoute exact path={['/proveedores']} isLoggedIn={isLoggedIn} component={ProvidersPage}/>
                <Route exact path={'/ingresar'} component={AuthorizationPage}/>
            </Switch>
        </main>
    )
}
