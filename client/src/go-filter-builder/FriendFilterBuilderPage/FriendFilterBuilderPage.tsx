import {useTranslation} from 'react-i18next';
import {FilterBuilderPage} from '../FilterBuilderPage/FilterBuilderPage';
import {useFriendFilterConfigs} from '../hooks/useFriendFilterConfigs';

export interface FriendFilterBuilderPageProps {
    'data-testid'?: string;
}

/** El armador de filtros de la lista de amigos. Ver `FilterBuilderPage`. */
export const FriendFilterBuilderPage = (props: FriendFilterBuilderPageProps) => {
    const {t} = useTranslation();

    return (
        <FilterBuilderPage data-testid={'go-friend-filter-builder-page'}
                           configs={useFriendFilterConfigs()}
                           title={t('go.filter.page.friend.title')}
                           subtitle={t('go.filter.page.friend.subtitle')}
                           {...props}/>
    );
};
