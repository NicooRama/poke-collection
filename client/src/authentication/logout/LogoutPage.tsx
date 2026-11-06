import {useEffect} from "react";
import {useAuth0} from "@auth0/auth0-react";
import {Loader} from "@consus/react-ui";
import {clearTokenGetter} from "../../core/axios";
import {basename} from "../../basename";

export const LogoutPage = () => {
    const {logout} = useAuth0();

    useEffect(() => {
        clearTokenGetter();
        logout({logoutParams: {returnTo: `${window.location.origin}${basename}/`}});
    }, [logout]);

    return <Loader center={true}/>;
};
