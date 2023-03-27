import { Route } from "react-router-dom";
import { ContactPage } from "./ContactPage";
import {ContactPageSuccess} from "./ContactPageSuccess";

export const contactRoutes = () => {
    const key = (index: number) => `contactRoute-${index}`;

    return([
        <Route key={key(1)} exact path='/contacto' component={ContactPage}/>,
        <Route key={key(2)} exact path='/contacto/exito' component={ContactPageSuccess}/>
    ])
}
