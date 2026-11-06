import React from "react";
import {AppState, Auth0Provider} from "@auth0/auth0-react";
import {config} from "../core/config";
import {history} from "../shared/history";
import {basename} from "../basename";
import {useAuth0Session} from "./auth0Session";

/* Va dentro del router: `history` ya tiene el `navigate` registrado por
   `NavigationBridge`, que monta antes en el árbol. */
const onRedirectCallback = (appState?: AppState) => {
    history.replace(appState?.returnTo || '/');
};

const Auth0Session = ({children}: { children: React.ReactNode }) => {
    useAuth0Session();
    return <>{children}</>;
};

/**
 * Login con Auth0 (Universal Login), igual que el diario y kaizen. La sesión se
 * guarda en `localStorage` con refresh tokens: sobrevive a cerrar la pestaña.
 */
export const AuthProvider = ({children}: { children: React.ReactNode }) => (
    <Auth0Provider domain={config.auth0.domain}
                   clientId={config.auth0.clientId}
                   onRedirectCallback={onRedirectCallback}
                   cacheLocation={'localstorage'}
                   useRefreshTokens={true}
                   authorizationParams={{
                       redirect_uri: `${window.location.origin}${basename}/`,
                       audience: config.auth0.audience,
                       scope: "openid profile email offline_access",
                   }}>
        <Auth0Session>{children}</Auth0Session>
    </Auth0Provider>
);
