import {Container, ErrorPage as ConsusErrorPage} from '@consus/react-ui';
import { useNavigate } from 'react-router-dom';
import {GenerationMessages} from "./generation.messages";

export const InitializeErrorPage = () => {
    const navigate = useNavigate();

    const onActionClick = () => {
        navigate('/inicializar');
    }

    return (<Container>
        <ConsusErrorPage onClick={onActionClick}
                         message={GenerationMessages.INITIALIZE_ERROR}
                         buttonText={'Volver a intentar'}
        />
    </Container>)
};
