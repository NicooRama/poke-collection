import {GuardedRoute} from '@consus/react-ui';
import {TomyVariantListPage} from './TomyVariantListPage';
import {TomyVariantFormPage} from './TomyVariantFormPage';

const baseUrl = `/tomy-variants`;

export const tomyVariantRoutes = (isLoggedIn: boolean) => {
    const key = (index: number) => `TomyVariantRoute-${index}`;

    return [
        <GuardedRoute key={key(1)} exact path={`${baseUrl}`} isLoggedIn={isLoggedIn} component={TomyVariantListPage}/>,
        <GuardedRoute key={key(2)} exact path={`${baseUrl}/nuevo`} isLoggedIn={isLoggedIn} component={TomyVariantFormPage}/>,
        <GuardedRoute key={key(3)} exact path={`${baseUrl}/:id/editar`} isLoggedIn={isLoggedIn} component={TomyVariantFormPage}/>,
    ];
};
