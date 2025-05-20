import { PokedexPage } from "./PokedexPage";
import { PokedexDetailsPage } from "./PokedexDetailsPage";
import { Route } from "react-router-dom";

const baseUrl = `/pokedexes`;

export const pokedexRoutes = () => {
    const key = (index : number) => `PokedexRoute-${index}`;

    return ([
        <Route key={key(1)} exact path={`${baseUrl}`} component={ PokedexPage} />,
        <Route key={key(3)} exact path={`${baseUrl}/:id`} component={ PokedexDetailsPage} />,
    ])
}
