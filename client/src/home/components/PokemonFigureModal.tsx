import {Badge, Modal, Overline, Tabs} from '@consus/react-ui';
import {PokemonForm} from './PokemonForm';
import {PokemonDetails} from './PokemonDetails';
import {FigureFlags, hasFlags} from './FigureFlags';
import {displayPokemon} from '../pokemon.utils';
import {PokemonFigure, Status, Variant} from '../../groups/group.interface';
import {Provider} from '../../providers/provider.interface';
import {StatusChips} from '../../core/components/StatusFilter/StatusChips';
import styles from './PokemonFigureModal.module.css';

interface Props {
    pokemon?: PokemonFigure;
    isOpen: boolean;
    onClose: () => void;
    onFormSubmit: (values: any) => Promise<void>;
    onStatusChange: (pokemon: PokemonFigure, status: Status) => void;
    onVariantStatusChange: (pokemon: PokemonFigure, variant: Variant, status: Status) => void;
    isFormView: boolean;
    onChangeFormView: () => void;
    providers: Provider[];
}

const TABS = [
    {id: 'detail', label: 'Detalle'},
    {id: 'edit', label: 'Editar'},
];

/**
 * La ficha de una figura.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Usa el `Modal` de la librería en vez de `react-modal`. Aquel se configuraba
 *   con un objeto de estilos inline MÁS un `.ReactModal__Content` global con
 *   `width: fill-available` — dos lugares para un solo ancho. `<dialog>` trae la
 *   trampa de foco, Escape y el fondo inerte, que no había.
 * · El estado se edita en UN solo lugar. Estaba en la columna izquierda, otra vez
 *   como texto en el detalle, y otra vez por cada variante: con seis variantes el
 *   modal mostraba veinticuatro botones de colores.
 * · Detalle y edición son pestañas y no un botón que cambia de texto. El botón
 *   decía el modo al que iba, así que para saber en cuál estabas había que leer
 *   el contenido.
 */
export const PokemonFigureModal = ({
                                       pokemon,
                                       providers,
                                       isOpen,
                                       onClose,
                                       onFormSubmit,
                                       onStatusChange,
                                       onVariantStatusChange,
                                       isFormView,
                                       onChangeFormView,
                                   }: Props) => {
    if (!pokemon) return <Modal open={false} onClose={onClose} title={''}/>;

    return (
        <Modal open={isOpen}
               onClose={onClose}
               title={displayPokemon(pokemon)}
               size={'lg'}>
            <div className={styles.head}>
                <img className={styles.image} src={pokemon.image} alt={''}/>
                <div className={styles.headInfo}>
                    {hasFlags(pokemon) && (
                        <Badge intent={'neutral'} variant={'soft'} size={'sm'} className={styles.flags}>
                            <FigureFlags pokemon={pokemon} size={12}/>
                        </Badge>
                    )}
                    <div className={styles.statusField}>
                        <Overline tag={'h3'}>Estado</Overline>
                        <StatusChips selected={pokemon.status}
                                     onChange={(status) => status && onStatusChange(pokemon, status)}/>
                    </div>
                </div>
            </div>

            <Tabs items={TABS}
                  label={'Vista de la figura'}
                  value={isFormView ? 'edit' : 'detail'}
                  onChange={(next) => {
                      /* El modo lo maneja la pantalla, y sólo sabe alternar. */
                      if ((next === 'edit') !== isFormView) onChangeFormView();
                  }}>
                {isFormView
                    ? <PokemonForm pokemon={pokemon} providers={providers} onSubmit={onFormSubmit}/>
                    : <PokemonDetails pokemon={pokemon}
                                      providers={providers}
                                      onVariantStatusChange={(variant, status) => onVariantStatusChange(pokemon, variant, status)}/>}
            </Tabs>
        </Modal>
    );
};
