import {Route} from "react-router-dom"
import {SelectGenerationPage} from "./SelectGenerationPage/SelectGenerationPage";
import {InitializeErrorPage} from "./InitializeErrorPage";
import {GuardedRoute} from "../shared/components/guarded-route/GuardedRoute";
import {InitializingPage} from "./InitializingPage";

export const generationRoutes = (isLoggedIn = false,
                                 props:any = {}) => {
    return ([
        <GuardedRoute exact path={"/inicializar"} isLoggedIn={isLoggedIn} component={SelectGenerationPage} {...props}/>,
        <GuardedRoute exact path={"/inicializar/error"} isLoggedIn={isLoggedIn}
                      component={InitializeErrorPage} {...props}/>,
        <GuardedRoute exact path={"/inicializar/iniciando"} isLoggedIn={isLoggedIn}
                      component={InitializingPage} {...props}/>
    ])
}
