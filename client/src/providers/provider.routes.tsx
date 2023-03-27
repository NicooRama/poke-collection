import {GuardedRoute} from "../shared/components/guarded-route/GuardedRoute";
import { ProvidersPage } from "./ProvidersPage";

export const providerRoutes = (isLoggedIn: boolean, {initialized, loading}: any) => {
    const key = (index : number) => `providerRoute-${index}`;

    const additionalProps = {
        initialized: {initialized, loading},
        validateInitialized: true
    }

    return([
        <GuardedRoute exact key={key(1)} path='/proveedores' isLoggedIn={isLoggedIn} component={ProvidersPage} {...additionalProps}/>,
        <GuardedRoute exact key={key(2)} path='/proveedores/nuevo' isLoggedIn={isLoggedIn} component={ProvidersPage}
                      componentProps={{formView: true}} {...additionalProps}/>,
        <GuardedRoute exact key={key(3)} path='/proveedores/:id' isLoggedIn={isLoggedIn} component={ProvidersPage} {...additionalProps}/>,
        <GuardedRoute exact key={key(4)} path='/proveedores/:id/editar' isLoggedIn={isLoggedIn} component={ProvidersPage} componentProps={{formView: true}} {...additionalProps}/>,
    ])
}
