import {Container, ErrorPage as ConsusErrorPage} from '@consus/react-ui-v2';
import { useHistory } from 'react-router-dom';

export const ErrorPage = ({resetErrorBoundary}: any) => {
    const history = useHistory();

    const onActionClick = () => {
        history.push('/');
        resetErrorBoundary();
    }

    return (<Container>
        <ConsusErrorPage onClick={onActionClick} />
    </Container>)
};
