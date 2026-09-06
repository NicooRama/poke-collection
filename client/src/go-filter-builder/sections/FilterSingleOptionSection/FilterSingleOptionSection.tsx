import {useState} from 'react';
import {Filter} from '../../goFilter.interface';
import {FilterOption} from '../../components/filter.layout';

export interface FilterSingleOptionSectionProps {
    title: string;
    filter: Filter;
    image: string;
    isBlankImage?: boolean;
    hidden?: boolean;
    onChange: (selected: {options: Filter[], value: string, connector: string, negated: boolean}) => void;
}

const EMPTY = {options: [] as Filter[], value: '', connector: ',', negated: false};

/**
 * Un filtro de sí/no: shiny, legendario, XXL.
 *
 * ─── Por qué ya no trae recuadro ─────────────────────────────────────────────
 * Antes cada uno era un `FilterVariantContainer` con su título arriba y una
 * tarjeta con la imagen adentro. Diez de estos, uno abajo del otro, eran diez
 * recuadros con un interruptor cada uno: el 60% de la pantalla para el 10% de
 * las decisiones.
 *
 * Ahora renderiza SÓLO el chip; quien lo usa (`PokemonFilterBuilderPage`) mete
 * todos los de una sección en una misma tarjeta. El título del filtro pasó a ser
 * la etiqueta del chip, que es donde la persona lo estaba leyendo igual.
 *
 * ─── El estado no se avisa al montar ─────────────────────────────────────────
 * La versión anterior llamaba a `onChange` desde un `useEffect` sin guardas, así
 * que al montarse pisaba lo que hubiera en el padre. Acá se avisa sólo cuando
 * alguien toca algo.
 */
export const FilterSingleOptionSection = ({
                                              title,
                                              filter,
                                              image,
                                              isBlankImage,
                                              hidden,
                                              onChange,
                                          }: FilterSingleOptionSectionProps) => {
    const [selected, setSelected] = useState(EMPTY);
    const active = selected.options.length > 0;

    const update = (next: typeof EMPTY) => {
        setSelected(next);
        onChange(next);
    };

    const toggle = () => update(active ? EMPTY : {...EMPTY, options: [filter]});

    /* Excluir implica prenderlo: "no shiny" es un filtro, "nada" no lo es. */
    const negate = () => update({...EMPTY, options: [filter], negated: !selected.negated});

    return (
        <FilterOption label={title}
                      image={image}
                      blankImage={isBlankImage}
                      selected={active}
                      negated={selected.negated}
                      onToggle={toggle}
                      onNegate={negate}
                      hidden={hidden}/>
    );
};
