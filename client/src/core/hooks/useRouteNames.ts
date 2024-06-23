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
            pokemonFilters: t('routes.go.pokemonFilters'),
            friendFilters: t('routes.go.friendFilters'),
            pvpRanksRequirements: t('routes.go.pvpRanksRequirements'),
            recommendedSites: t('routes.go.recommendedSites'),
            pvpInfo: t('routes.go.pvpInfo'),
        }
    }
}
