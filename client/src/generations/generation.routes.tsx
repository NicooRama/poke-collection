import {SelectGenerationPage} from "./SelectGenerationPage/SelectGenerationPage";
import {InitializeErrorPage} from "./InitializeErrorPage";
import {InitializingPage} from "./InitializingPage";
import {GuardedRoute} from "@consus/react-ui";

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
