import {useTranslation} from "react-i18next";

export const useRouteNames = () => {
    const {t} = useTranslation();

    return {
        authentication: {
            logout: t('routes.authentication.logout'),
            signIn: t('routes.authentication.signIn'),
            signUp: t('routes.authentication.signUp'),
            termsAndConditions: t('routes.authentication.termsAndConditions'),
        },
        go: {
            filters: t('routes.go.filters'),
            pvpRanksRequirements: t('routes.go.pvpRanksRequirements'),
            recommendedSites: t('routes.go.recommendedSites'),
        }
    }
}
