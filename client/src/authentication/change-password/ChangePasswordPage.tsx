import {PasswordForm} from '@consus/react-forms';
import {useParams} from 'react-router-dom';
import {changePassword} from '../authentication.actions';
import {AuthPageLayout} from '../AuthPageLayout';

export const ChangePasswordPage = () => {
    const params: {email?: string; recoverToken?: string} = useParams();

    return (
        <AuthPageLayout>
            <PasswordForm onSubmit={({password}: any) =>
                changePassword(params.email as string, params.recoverToken as string, password)}/>
        </AuthPageLayout>
    );
};
