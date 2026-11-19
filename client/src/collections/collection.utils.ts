import {CollectionVariant} from "./collection.interface";
import shadow from "./assets/shadow.png";
import purified from "./assets/purified.png";
import raid from "./assets/raid.png";
import lucky from "./assets/lucky.png";
import home from "./assets/home.svg";
import hundo from "./assets/hundo.png";
import xxl from "./assets/xxl.png";
import xxs from "./assets/xxs.png";
import shiny from "./assets/shiny.svg";
import {Status} from "../groups/group.interface";

export const collectionVariant = (): CollectionVariant => ({
    type: '',
    name: '',
    description: ''
})

export const variantIconMap = {
    shadow,
    purified,
    raid,
    lucky,
    home,
    hundo,
    xxl,
    xxs,
    shiny,
}

/** Click derecho en el detalle de una colección: lo que falta se consigue, y lo conseguido pasa a perfecto. */
export const getRightClickStatus = (status?: Status): Status =>
    status === 'owned' || status === 'perfect' ? 'perfect' : 'owned';

export const getNextStatus = (status: Status) => {
    let updatedStatus: Status = 'pending';
    if(!status || status === 'pending') updatedStatus = 'owned';
    if(status === 'owned') updatedStatus = 'perfect';
    if(status === 'perfect') updatedStatus = 'shipped';
    if(status === 'shipped') updatedStatus = 'owned';
    return updatedStatus;
}
