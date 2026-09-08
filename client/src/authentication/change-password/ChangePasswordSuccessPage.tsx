import {ChangePasswordSuccessPage as ChangePasswordSuccess} from '@consus/react-forms';
import {useLocation, useNavigate} from 'react-router-dom';
import {LocationDescriptorObject} from 'history';
import {AuthPageLayout} from '../AuthPageLayout';

export const ChangePasswordSuccessPage = () => {
    const location: LocationDescriptorObject<{message: string}> = useLocation();
    const navigate = useNavigate();

    return (
        <AuthPageLayout>
            <ChangePasswordSuccess message={location?.state?.message as string}
                                   onLoginClick={() => navigate('/ingresar')}/>
        </AuthPageLayout>
    );
};
