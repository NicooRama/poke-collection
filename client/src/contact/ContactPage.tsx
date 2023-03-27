/** @jsxImportSource @emotion/react */

import { Container } from "@consus/react-ui-v2";
import {useUserData} from "../authentication/authentication.hooks";
import {ContactForm} from "./ContactForm";
import {useEffect, useState} from "react";
import {ContactService} from "./contact.service";
import { toast } from "react-toastify";
import {ContactMessages} from "./contact.messages";
import {history} from "../shared/history";

export const ContactPage = () => {
    const user = useUserData();
    const email = user?.username;
    const [reasons, setReasons] = useState([]);

    useEffect(() => {
        ContactService.getReasons().then((response: any) => {
            setReasons(response.data);
        }).catch(() => {
            toast.error(ContactMessages.LOAD_REASONS_ERROR);
        });
    }, [])


    const sendClaim = async (contact: any) => {
        let response;
        try {
            response = await ContactService.create(contact);
        } catch (e) {
            toast.error(ContactMessages.CREATE_ERROR);
            return;
        };
        toast.success(response.data.data);
        history.push('/contacto/exito')
    }

    return (<Container>
        <ContactForm email={email} reasons={reasons} onSubmit={sendClaim}/>
    </Container>)
};
