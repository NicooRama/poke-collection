import {SignInForm} from '@consus/react-forms';
import {useLocation} from 'react-router-dom';
import {signIn} from '../authentication.actions';
import {AuthPageLayout} from '../AuthPageLayout';

export const SignInPage = () => {
    const location = useLocation();
    const {state}: any = location;

    return (
        <AuthPageLayout>
            <SignInForm onSubmit={({username, password}: any) => signIn(username, password, state?.from?.pathname)}/>
        </AuthPageLayout>
    );
};
