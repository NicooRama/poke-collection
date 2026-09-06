import { SignInForm } from "@consus/react-forms";
import {Container} from "../../lib/@consus/react-ui/legacy";
import {useLocation} from "react-router-dom";
import {signIn} from "../authentication.actions";

export const SignInPage = () => {
    const location = useLocation();
    const { state }: any = location;

    const onSubmit = async ({username, password}: any) => {
        await signIn(username, password, state?.from?.pathname);
    }

    return (<Container>
        <SignInForm onSubmit={onSubmit}/>
    </Container>)
};
