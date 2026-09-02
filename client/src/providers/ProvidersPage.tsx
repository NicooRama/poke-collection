import {Card, Container, List, NewEntityCard, NotFound, SelectEntityCard, SkeletonList, SkeletonLoader, SkeletonSquare} from '@consus/react-ui';
import {Provider} from "./provider.interface";
import {ProviderCard} from "./components/ProviderCard";
import {ProviderForm} from "./components/ProviderForm";
import {ProviderDetails} from "./components/ProviderDetails";
import {useNavigate} from "react-router-dom";
import {useParams} from "react-router-dom";
import {
    useProviders,
    useRemoveProvider,
    useSaveProvider,
    useSelectedProvider,
    useUpdateProvider
} from "./provider.hooks";
import styles from './ProvidersPage.module.css';

interface Props {
    formView: boolean;
}

export const ProvidersPage = ({formView = false}: Props) => {
    const params = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [providers, loading] = useProviders();

    const [saveProvider] = useSaveProvider();
    const [removeProvider] = useRemoveProvider();
    const [updateProvider] = useUpdateProvider(true);
    const [selectedProvider, loadingProvider, providerError] = useSelectedProvider(params.id ?? '');

    const selectProvider = (provider: Provider) => {
        navigate(`/proveedores/${provider._id}`);
    }

    const handleSubmitForm = async (provider: Provider) => {
        let response;
        if (!selectedProvider) {
            response = await handleSaveProvider(provider);
        } else {
            response = await handleUpdateProvider(provider);
        }
        navigate(`/proveedores/${response.data.data._id}`)
    }

    const handleSaveProvider = async (provider: Provider) => {
        return await saveProvider(provider);
    }

    const handleUpdateProvider = async (provider: Provider) => {
        return await updateProvider(provider);
    }

    const handleRemoveProvider = async (event: Event, provider: Provider) => {
        event.stopPropagation();
        await removeProvider(provider._id as string);
        navigate('/proveedores');
    }

    const renderProviders: any[] = [{type: 'form'}, ...providers]

    const switchToFormMode = () => {
        navigate('/proveedores/nuevo')
    }

    const handleShowEditForm = () => {
        navigate(`/proveedores/${selectedProvider._id}/editar`)
    }
    return (<Container className={styles.styledContainer}>
        <SkeletonLoader loading={loading} skeleton={<SkeletonList cardQuantity={5} cardWidth={'88px'}/>}>
            <List items={renderProviders}
                  activeItem={selectedProvider}
                  paginated={true}
                  paginationProps={{
                      hideOnSinglePage: true,
                  }}
                  render={((provider: any) => {
                      return (provider.type === 'form') ?
                          <NewEntityCard className={styles.styledNewEntityCard} description={'Crear un nuevo proveedor'}
                                               onClick={switchToFormMode}/> :
                          <ProviderCard
                              provider={provider}
                              onClick={() => selectProvider(provider)}
                              active={selectedProvider?._id === provider._id}
                              onClickRemove={(event) => handleRemoveProvider(event, provider)}/>
                  }) as any}
            />
        </SkeletonLoader>
        {
            !switchToFormMode && !selectedProvider && !loadingProvider && !providerError &&
            <SelectEntityCard text={"Seleccioná un proveedor"}/>
        }
        {
            formView ? <Card>
                <ProviderForm provider={selectedProvider} onSubmit={handleSubmitForm}/>
            </Card> : (
                <SkeletonLoader loading={loadingProvider} skeleton={<SkeletonSquare height={'400px'}/>}>
                    {
                        selectedProvider ? <Card>
                                <ProviderDetails provider={selectedProvider} onEditClick={handleShowEditForm}/>
                            </Card> :
                            providerError ? <Card>
                                <NotFound className={styles.styledNotFound} message={'No pudimos encontrar el proveedor que estas buscando'}
                                                showButton={false}
                                                onClick={() => {
                                                }}
                                />
                            </Card> : <div/>
                    }
                </SkeletonLoader>
            )
        }
    </Container>)
};
