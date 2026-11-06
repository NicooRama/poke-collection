import {useEffect} from "react";
import {useAuth0} from "@auth0/auth0-react";
import {Navigate} from "react-router-dom";
import {Loader} from "@consus/react-ui";

/* El alta también es de Auth0: abre el Universal Login directo en "registrarse". */
export const SignUpPage = () => {
    const {loginWithRedirect, isAuthenticated, isLoading} = useAuth0();

    useEffect(() => {
        if (isLoading || isAuthenticated) return;
        loginWithRedirect({authorizationParams: {screen_hint: 'signup'}});
    }, [isLoading, isAuthenticated, loginWithRedirect]);

    if (isAuthenticated) return <Navigate to={'/'} replace/>;

    return <Loader center={true}/>;
};
