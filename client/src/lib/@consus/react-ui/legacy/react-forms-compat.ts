/**
 * Lo que `@consus/react-forms@5.0.0` cree que sigue existiendo en `@consus/react-ui`.
 *
 * react-forms declara `"@consus/react-ui": "^5.0.0"` como peer, pero 5.0.8 borró
 * nueve de los componentes que importa (`Container`, `FlexContainer`,
 * `GridContainer`, `CheckOptionsSelector`, `CheckOptionsSlider`,
 * `RadioOptionsSlider`, `RadioButtonGroup`, `OptionSelector`,
 * `InteractiveRemoveButton`). Con imports ESM eso no es un fallo en runtime sino
 * un error de rollup en build: "X is not exported by …/react-ui/dist/index.js".
 *
 * `vite.config.ts` redirige acá los imports de `@consus/react-ui` que vienen DE
 * DENTRO de react-forms. El resto de la app sigue importando la librería real.
 *
 * Se borra cuando se publique un `@consus/react-forms` compilado contra 5.0.8.
 */
export * from '@consus/react-ui';
export {Container, FlexContainer, GridContainer} from './Containers';
export {CheckOptionsSlider, CheckOptionsSelector, RadioOptionsSlider} from './CheckOptionsSlider';
export {
    InteractiveRemoveButton,
    OptionSelector,
    RadioButtonGroup,
} from './widgets';
