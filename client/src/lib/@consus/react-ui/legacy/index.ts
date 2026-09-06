/**
 * Shim de compatibilidad con @consus/react-ui v5.0.7.
 *
 * ─── Por qué existe ──────────────────────────────────────────────────────────
 * v5.0.8 borró `Container`, `FlexContainer`, `GridContainer`, `CheckOptionsSlider`,
 * `RadioButtonGroup`, `OptionSelector`, `SimpleTable`, `SelectEntityCard`,
 * `CardFooter`, `HeaderTitleCard`, `InteractiveButtonsPanel`,
 * `InteractiveRemoveButton` y `SubstractButton` — 92 errores de tipos en 66
 * archivos. El rediseño de la app va pantalla por pantalla, así que sin esto no
 * habría nada corriendo hasta terminar la última.
 *
 * ─── Cómo se borra ───────────────────────────────────────────────────────────
 * NO es una capa que se mantenga: es deuda con fecha de vencimiento. Cada
 * pantalla que se rediseña con los patrones de v5 (`PageContainer`,
 * `PageHeaderBar`, `AutoGrid`, `Card`+`CardSection`, `Modal`…) borra su import de
 * acá. Cuando no queden imports, se borra la carpeta entera.
 *
 * Para ver qué queda pendiente:
 *     grep -rl "react-ui/legacy" src
 *
 * ─── Qué NO es ───────────────────────────────────────────────────────────────
 * No reproduce el CSS original (la librería lo borró junto con los componentes).
 * Reproduce el COMPORTAMIENTO y un aspecto razonable con los tokens actuales,
 * lo suficiente para que las pantallas todavía sin migrar sigan usables.
 */
export {Container, FlexContainer, GridContainer} from './Containers';
export type {ContainerProps, FlexContainerProps, GridContainerProps} from './Containers';

export {CheckOptionsSlider} from './CheckOptionsSlider';
export type {CheckOptionsSliderProps, OptionsSliderRender} from './CheckOptionsSlider';

export {
    CardFooter,
    HeaderTitleCard,
    InteractiveButtonsPanel,
    InteractiveRemoveButton,
    OptionSelector,
    RadioButtonGroup,
    SelectEntityCard,
    SimpleTable,
    SubstractButton,
    interactiveButtonsPanelParentStyles,
} from './widgets';
export type {
    CardFooterProps,
    HeaderTitleCardProps,
    InteractiveButtonsPanelProps,
    InteractiveRemoveButtonProps,
    OptionSelectorProps,
    RadioButtonGroupProps,
    SelectEntityCardProps,
    SimpleTableHeader,
    SimpleTableProps,
} from './widgets';
