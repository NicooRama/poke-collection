/** @jsxImportSource @emotion/react */

import {Container} from "@consus/react-ui-v2";
import {AuthorizationForm} from "./AuthorizationForm";
import {storeApiKey} from "./authorization.service";

interface Props {

}

export const AuthorizationPage = ({}: Props) => {
    const login = async ({apiKey}: any) => {
        await storeApiKey(apiKey);
        window.location.href = '/';
    }

    return (<Container>
        <AuthorizationForm onSubmit={login}/>
    </Container>)
};
