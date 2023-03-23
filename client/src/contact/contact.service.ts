import {Contact} from "./contact.interface";
import {apiAxiosInstance} from "../core/axios";

export const ContactService = {
    create: (contact: Contact) => apiAxiosInstance.post(`/contact`, contact),
    getReasons: () => apiAxiosInstance.get(`/contact/reasons`),
}
