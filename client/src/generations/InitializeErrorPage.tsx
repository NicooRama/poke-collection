import {Container, ErrorPage as ConsusErrorPage} from '@consus/react-ui-v2';
import { useHistory } from 'react-router-dom';
import {GenerationMessages} from "./generation.messages";

export const InitializeErrorPage = () => {
    const history = useHistory();

    const onActionClick = () => {
        history.push('/inicializar');
    }

    return (<Container>
        <ConsusErrorPage onClick={onActionClick}
                         message={GenerationMessages.INITIALIZE_ERROR}
                         buttonText={'Volver a intentar'}
        />
    </Container>)
};
