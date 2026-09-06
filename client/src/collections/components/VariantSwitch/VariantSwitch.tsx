import {SegmentedControl, useSingleValueFilter} from '@consus/react-ui';

const VARIANTS = [
    {value: 'normal', label: 'Normal'},
    {value: 'shiny', label: 'Shiny'},
];

/**
 * Normal o variocolor: contra cuál de las dos versiones se marca el progreso.
 *
 * ─── Por qué dejó de ser un `Switch` ─────────────────────────────────────────
 * Un interruptor dice "prendido / apagado", y acá las dos opciones son igual de
 * legítimas: no se está activando "shiny", se está eligiendo cuál mirar. Encima
 * la etiqueta cambiaba con el estado, así que el control mostraba la opción
 * ACTUAL y no las disponibles — para saber que existía la otra había que
 * tocarlo. Un segmentado muestra las dos y marca cuál está elegida.
 */
export const VariantSwitch = () => {
    const [variant, changeFilter] = useSingleValueFilter(VARIANTS, 'variant', 'value');
    const value = (variant?.value as string) ?? 'normal';

    return (
        <SegmentedControl label={'Versión del pokémon'}
                          size={'sm'}
                          value={value}
                          onChange={(next) => changeFilter()(VARIANTS.find((option) => option.value === next) ?? VARIANTS[0])}
                          options={VARIANTS}/>
    );
};
