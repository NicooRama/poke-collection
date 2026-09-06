import {useTranslation} from 'react-i18next';
import {FilterBuilderPage} from '../FilterBuilderPage/FilterBuilderPage';
import {usePokemonFilterConfigs} from '../hooks/usePokemonFilterConfigs';

export interface GoFilterBuilderPageProps {
    'data-testid'?: string;
}

/**
 * El armador de filtros de pokémon. Es la pantalla de entrada de la app.
 *
 * Toda la mecánica vive en `FilterBuilderPage`, que comparte con la de amigos:
 * lo único propio de esta pantalla es qué filtros ofrece y cómo se presenta.
 */
export const PokemonFilterBuilderPage = (props: GoFilterBuilderPageProps) => {
    const {t} = useTranslation();

    return (
        <FilterBuilderPage data-testid={'go-filter-builder-page'}
                           configs={usePokemonFilterConfigs()}
                           title={t('go.filter.page.pokemon.title')}
                           subtitle={t('go.filter.page.pokemon.subtitle')}
                           {...props}/>
    );
};
