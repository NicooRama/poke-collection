import {SignUpForm} from '@consus/react-forms';
import {signUp} from '../authentication.actions';
import {AuthPageLayout} from '../AuthPageLayout';

export const SignUpPage = () => (
    <AuthPageLayout>
        <SignUpForm onSubmit={({username, password}: any) => signUp(username, password)}/>
    </AuthPageLayout>
);
