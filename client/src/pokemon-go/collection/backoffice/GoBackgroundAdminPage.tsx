import {useMemo, useState} from 'react';
import {
    AutoGrid,
    Badge,
    Button,
    Card,
    EmptyState,
    Loader,
    Modal,
    PageContainer,
    PageHeaderBar,
    PageHeaderRow,
    PageHeaderTitle,
    Text,
} from '@consus/react-ui';
import {faPlus} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {useIsAdmin} from '../../../authentication/role/role.hooks';
import {useGoCatalog, useManualBackgroundMutations, useManualBackgrounds} from '../goCollection.hooks';
import {GoBackground, GoBackgroundInput} from '../goCollection.interface';
import {backgroundStyle} from '../goCollection.slots';
import {GoBackgroundForm} from './GoBackgroundForm';
import styles from './GoBackgroundAdminPage.module.css';

/**
 * Backoffice (solo admin): fondos de GO que Bulbapedia todavía no lista.
 *
 * Se guardan junto a los sincronizados, marcados como manuales: aparecen en la
 * colección como cualquier otro fondo y la sincronización de los lunes no los
 * toca. Cuando Bulbapedia lo agregue, conviene borrar el manual para no tenerlo
 * dos veces.
 */
export const GoBackgroundAdminPage = () => {
    const [isAdmin, adminLoading] = useIsAdmin();
    const [backgrounds, loading] = useManualBackgrounds(isAdmin);
    const [catalog] = useGoCatalog();
    const {create, update, remove} = useManualBackgroundMutations();

    const [editing, setEditing] = useState<GoBackground | undefined>(undefined);
    const [formOpen, setFormOpen] = useState(false);
    const [toRemove, setToRemove] = useState<GoBackground | undefined>(undefined);

    const pokemons = useMemo(() => (catalog?.pokemons || []).filter(pokemon => pokemon.kind !== 'female'), [catalog]);
    const nameByKey = useMemo(() => new Map(pokemons.map(pokemon => [pokemon.key, pokemon.name])), [pokemons]);

    if (adminLoading) return <Loader center={true}/>;
    if (!isAdmin) {
        return (
            <PageContainer rhythm={'none'} className={styles.page}>
                <div className={styles.body}>
                    <EmptyState title={'Solo para administradores'} description={'Esta sección es del backoffice.'} headingLevel={2}/>
                </div>
            </PageContainer>
        );
    }

    const openForm = (background?: GoBackground) => {
        setEditing(background);
        setFormOpen(true);
    };

    const save = (input: GoBackgroundInput) => {
        const options = {onSuccess: () => setFormOpen(false)};
        if (editing) update.mutate({key: editing.key, input}, options);
        else create.mutate(input, options);
    };

    const summary = (background: GoBackground) => {
        const names = background.eligible.map(item => nameByKey.get(item.pokemonKey) || item.pokemonKey);
        return names.length > 4 ? `${names.slice(0, 4).join(', ')} y ${names.length - 4} más` : names.join(', ');
    };

    return (
        <PageContainer rhythm={'none'} className={styles.page}>
            <PageHeaderBar>
                <PageHeaderRow align={'end'}>
                    <PageHeaderTitle title={'Fondos GO'}
                                     subtitle={'Fondos que Bulbapedia todavía no lista. Se suman a la colección y la sincronización no los toca.'}/>
                    <Button variant={'solid'}
                            intent={'brand'}
                            onClick={() => openForm()}
                            iconStart={<FontAwesomeIcon icon={faPlus}/>}>
                        Nuevo fondo
                    </Button>
                </PageHeaderRow>
            </PageHeaderBar>

            <div className={styles.body}>
                {loading ? <Loader center={true}/> : backgrounds.length === 0 ? (
                    <EmptyState title={'Todavía no hay fondos manuales'}
                                description={'Cargá acá los fondos nuevos hasta que aparezcan en Bulbapedia.'}
                                headingLevel={2}
                                variant={'dashed'}
                                action={<Button variant={'solid'} intent={'brand'} onClick={() => openForm()}>Cargar el primero</Button>}/>
                ) : (
                    <AutoGrid minItemWidth={260} gap={'md'}>
                        {backgrounds.map(background => (
                            <Card key={background.key} className={styles.card}>
                                <div className={styles.image} style={backgroundStyle(background, 16 / 9)}/>
                                <div className={styles.info}>
                                    <div className={styles.title}>
                                        <Text weight={'semiBold'} truncate={true}>{background.name}</Text>
                                        {background.active === false && <Badge>Oculto</Badge>}
                                    </div>
                                    <Text size={'xs'} color={'muted'}>
                                        {background.kind === 'location' ? 'De lugar' : 'Especial'}
                                        {background.period ? ` · ${background.period}` : ''}
                                    </Text>
                                    <Text size={'sm'} title={summary(background)} truncate={true}>
                                        {background.eligible.length} pokémon: {summary(background)}
                                    </Text>
                                </div>
                                <div className={styles.actions}>
                                    <Button variant={'outline'} size={'sm'} onClick={() => openForm(background)}>Editar</Button>
                                    <Button variant={'ghost'} intent={'danger'} size={'sm'} onClick={() => setToRemove(background)}>Borrar</Button>
                                </div>
                            </Card>
                        ))}
                    </AutoGrid>
                )}
            </div>

            <GoBackgroundForm open={formOpen}
                              background={editing}
                              pokemons={pokemons}
                              saving={create.isLoading || update.isLoading}
                              onClose={() => setFormOpen(false)}
                              onSubmit={save}/>

            <Modal open={!!toRemove}
                   onClose={() => setToRemove(undefined)}
                   title={`Borrar ${toRemove?.name || ''}`}
                   description={'Deja de aparecer en la colección. Las marcas de los usuarios se conservan y vuelven si se crea de nuevo con el mismo nombre; para ocultarlo sin borrarlo, editalo y apagá "Visible en la colección".'}
                   size={'sm'}
                   footer={
                       <>
                           <Button variant={'ghost'} intent={'neutral'} onClick={() => setToRemove(undefined)}>Cancelar</Button>
                           <Button variant={'solid'}
                                   intent={'danger'}
                                   loading={remove.isLoading}
                                   onClick={() => toRemove && remove.mutate(toRemove.key, {onSuccess: () => setToRemove(undefined)})}>
                               Borrar
                           </Button>
                       </>
                   }/>
        </PageContainer>
    );
};
