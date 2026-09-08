import {ErrorPage as ConsusErrorPage, PageContainer} from '@consus/react-ui';
import {useNavigate} from 'react-router-dom';
import {GenerationMessages} from './generation.messages';

/** No se pudo inicializar la colección: se puede reintentar. */
export const InitializeErrorPage = () => {
    const navigate = useNavigate();

    return (
        <PageContainer>
            <ConsusErrorPage onClick={() => navigate('/inicializar')}
                             message={GenerationMessages.INITIALIZE_ERROR}
                             buttonText={'Volver a intentar'}/>
        </PageContainer>
    );
};
