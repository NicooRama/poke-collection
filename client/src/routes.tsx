import React from 'react';
import {Route, Switch} from "react-router-dom";
import {HomePage} from "./home/HomePage";
import {ProvidersPage} from "./providers/ProvidersPage";

export const Routes = () => {
    return (
        <main>
            <Switch>
                <Route exact path={['', '/']} component={HomePage}/>
                <Route exact path={['/proveedores']} component={ProvidersPage}/>
            </Switch>
        </main>
    )
}
