import {ErrorPage as ConsusErrorPage} from "@consus/react-ui";
import {Container} from "../../../lib/@consus/react-ui/legacy";
import { useNavigate } from 'react-router-dom';

export const ErrorPage = ({resetErrorBoundary}: any) => {
    const navigate = useNavigate();

    const onActionClick = () => {
        navigate('/');
        resetErrorBoundary();
    }

    return (<Container>
        <ConsusErrorPage onClick={onActionClick} />
    </Container>)
};
