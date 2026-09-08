import {ErrorPage as ConsusErrorPage, PageContainer} from '@consus/react-ui';
import {useNavigate} from 'react-router-dom';

/** La pantalla del `ErrorBoundary` cuando algo revienta sin control. */
export const ErrorPage = ({resetErrorBoundary}: any) => {
    const navigate = useNavigate();

    return (
        <PageContainer>
            <ConsusErrorPage onClick={() => {
                navigate('/');
                resetErrorBoundary();
            }}/>
        </PageContainer>
    );
};
