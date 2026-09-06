import {ChangePasswordSuccessPage as ChangePasswordSuccess} from '@consus/react-forms';
import { useNavigate, useLocation } from 'react-router-dom';
import {LocationDescriptorObject} from "history";
import {Container} from "../../lib/@consus/react-ui/legacy";

export const ChangePasswordSuccessPage = () => {
    const location: LocationDescriptorObject<{message: string}> = useLocation();
    const navigate = useNavigate();
    const onClick = () => navigate('/ingresar');

    return (<Container>
        <ChangePasswordSuccess message={location?.state?.message as string} onLoginClick={onClick}/>
    </Container>)
};
