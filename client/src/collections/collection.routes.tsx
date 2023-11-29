import {CollectionPage} from "./CollectionPage";
import { CollectionFormPage } from "./CollectionFormPage";
import { CollectionDetailsPage } from "./CollectionDetailsPage";
import { GuardedRoute } from "@consus/react-ui";

const baseUrl = `/colecciones`;

export const collectionRoutes = (isLoggedIn: boolean) => {
    const key = (index : number) => `CollectionRoute-${index}`;

    return ([
        <GuardedRoute key={key(1)} exact path={`${baseUrl}`} isLoggedIn={isLoggedIn} component={CollectionPage} />,
        <GuardedRoute key={key(2)} exact path={`${baseUrl}/nueva`} isLoggedIn={isLoggedIn} component={CollectionFormPage} />,
        <GuardedRoute key={key(3)} exact path={`${baseUrl}/:id`} isLoggedIn={isLoggedIn} component={CollectionDetailsPage} />,
        <GuardedRoute key={key(4)} exact path={`${baseUrl}/:id/editar`} isLoggedIn={isLoggedIn} component={CollectionFormPage} componentProps={{editMode: true}} />,
    ])
}
