import {GuardedRoute} from "../shared/components/router/GuardedRoute";
import {CollectionPage} from "./CollectionPage";
import { CollectionFormPage } from "./CollectionFormPage";
import { CollectionDetailsPage } from "./CollectionDetailsPage";

const baseUrl = `/collections`;

export const collectionRoutes = (isLoggedIn: boolean) => {
    const key = (index : number) => `CollectionRoute-${index}`;

    return ([
        <GuardedRoute key={key(1)} exact path={`${baseUrl}`} isLoggedIn={isLoggedIn} component={CollectionPage} />,
        <GuardedRoute key={key(2)} exact path={`${baseUrl}/nuevo`} isLoggedIn={isLoggedIn} component={CollectionFormPage} />,
        <GuardedRoute key={key(3)} exact path={`${baseUrl}/:id`} isLoggedIn={isLoggedIn} component={CollectionPage} />,
        <GuardedRoute key={key(4)} exact path={`${baseUrl}/:id/editar`} isLoggedIn={isLoggedIn} component={CollectionFormPage} componentProps={{editMode: true}} />,
        <GuardedRoute key={key(5)} exact path={`${baseUrl}/:id/detalle`} isLoggedIn={isLoggedIn} component={CollectionDetailsPage} />,
    ])
}
