/** @jsxImportSource @emotion/react */
import {Redirect, Route} from "react-router-dom";
import {ReactElement} from "react";

interface Props {
    isLoggedIn: boolean;
    component: ({props}: any) => ReactElement;
    componentProps?: object;
    validateInitialized?: boolean;
    initialized?: { initialized: boolean, loading: boolean }

    [routeProps: string]: any;
}

export const GuardedRoute = ({
                                 isLoggedIn,
                                 component: Component,
                                 validateInitialized = false,
                                 componentProps = {},
                                 initialized,
                                 ...routeProps
                             }: Props) => {
    return (<Route {...routeProps} render={(props) => {
        if (!isLoggedIn) return <Redirect to={{pathname: '/ingresar', state: {from: props.location}}}/>;
        if (!validateInitialized) {
            return <Component {...props} {...componentProps}/>
        }
        if(!initialized?.loading && !initialized?.initialized) {
            return <Redirect to={{pathname: '/inicializar'}}/>
        }
        return <Component {...props} {...componentProps}/>;
    }
    }>
    </Route>)
};
