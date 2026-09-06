import {Card, List, NewEntityCard, NotFound, SkeletonList, SkeletonLoader, SkeletonSquare} from "@consus/react-ui";
import {Container, SelectEntityCard} from "../lib/@consus/react-ui/legacy";
import { useNavigate, useParams } from 'react-router-dom';
import { Pokeball } from './pokeball.interface';
import { PokeballCard } from './components/PokeballCard';
import { PokeballForm } from './components/PokeballForm';
import { PokeballDetails } from './components/PokeballDetails';
import {
    usePokeballs,
    useRemovePokeball,
    useSavePokeball,
    useSelectedPokeball,
    useUpdatePokeball,
} from './pokeball.hooks';
import styles from './PokeballsPage.module.css';

interface Props {
    formView?: boolean;
}

export const PokeballsPage = ({ formView = false }: Props) => {
    const params = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [pokeballs, loading] = usePokeballs();

    const [savePokeball] = useSavePokeball();
    const [removePokeball] = useRemovePokeball();
    const [updatePokeball] = useUpdatePokeball(true);
    const [selectedPokeball, loadingPokeball, pokeballError] = useSelectedPokeball(params.id ?? '');

    const selectPokeball = (pokeball: Pokeball) => {
        navigate(`/pokeballs/${pokeball._id}`);
    };

    const handleSubmitForm = async (pokeball: Pokeball) => {
        let response;
        if (!selectedPokeball) {
            response = await handleSavePokeball(pokeball);
        } else {
            response = await handleUpdatePokeball(pokeball);
        }
        navigate(`/pokeballs/${response.data.data._id}`);
    };

    const handleSavePokeball = async (pokeball: Pokeball) => {
        return await savePokeball(pokeball);
    };

    const handleUpdatePokeball = async (pokeball: Pokeball) => {
        return await updatePokeball(pokeball);
    };

    const handleRemovePokeball = async (event: Event, pokeball: Pokeball) => {
        event.stopPropagation();
        await removePokeball(pokeball._id as string);
        navigate('/pokeballs');
    };

    const renderPokeballs: any[] = [{ type: 'form' }, ...pokeballs];

    const switchToFormMode = () => {
        navigate('/pokeballs/nuevo');
    };

    const handleShowEditForm = () => {
        navigate(`/pokeballs/${selectedPokeball._id}/editar`);
    };

    return (
        <Container className={styles.styledContainer}>
            <SkeletonLoader loading={loading} skeleton={<SkeletonList cardQuantity={5} cardWidth={'88px'} />}>
                <List
                    items={renderPokeballs}
                    activeItem={selectedPokeball}
                    paginated={true}
                    paginationProps={{
                        hideOnSinglePage: true,
                        pageSize: 10,
                    }}
                    render={((pokeball: any) => {
                        return pokeball.type === 'form' ? (
                            <NewEntityCard className={styles.styledNewEntityCard} description={'Crear una nueva pokeball'} onClick={switchToFormMode} />
                        ) : (
                            <PokeballCard
                                pokeball={pokeball}
                                onClick={() => selectPokeball(pokeball)}
                                active={selectedPokeball?._id === pokeball._id}
                                onClickRemove={(event) => handleRemovePokeball(event as any, pokeball)}
                            />
                        );
                    }) as any}
                />
            </SkeletonLoader>
            {!switchToFormMode && !selectedPokeball && !loadingPokeball && !pokeballError && (
                <SelectEntityCard text={'Seleccioná una pokeball'} />
            )}
            {formView ? (
                <Card>
                    <PokeballForm pokeball={selectedPokeball} onSubmit={handleSubmitForm} />
                </Card>
            ) : (
                <SkeletonLoader loading={loadingPokeball} skeleton={<SkeletonSquare height={'400px'} />}>
                    {selectedPokeball ? (
                        <Card>
                            <PokeballDetails pokeball={selectedPokeball} onEditClick={handleShowEditForm} />
                        </Card>
                    ) : pokeballError ? (
                        <Card>
                            <NotFound className={styles.styledNotFound}
                                message={'No pudimos encontrar la pokeball que estas buscando'}
                                showButton={false}
                                onClick={() => {}}
                            />
                        </Card>
                    ) : (
                        <div />
                    )}
                </SkeletonLoader>
            )}
        </Container>
    );
};
