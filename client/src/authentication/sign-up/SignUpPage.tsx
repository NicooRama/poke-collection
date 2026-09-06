import { SignUpForm } from "@consus/react-forms";
import {Container} from "../../lib/@consus/react-ui/legacy";
import {signUp} from "../authentication.actions";

export const SignUpPage = () => {
    const onSubmit = async ({username, password}: any) => {
        await signUp(username, password)
    }

    return (<Container>
        <SignUpForm onSubmit={onSubmit} />
    </Container>)
};
