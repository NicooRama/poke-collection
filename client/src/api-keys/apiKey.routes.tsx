import {GuardedRoute} from '@consus/react-ui';
import {ApiKeysPage} from './ApiKeysPage';

const baseUrl = `/api-keys`;

export const apiKeyRoutes = (isLoggedIn: boolean) => {
    const key = (index: number) => `ApiKeyRoute-${index}`;

    return [
        <GuardedRoute key={key(1)} exact path={`${baseUrl}`} isLoggedIn={isLoggedIn} component={ApiKeysPage}/>,
    ];
};
