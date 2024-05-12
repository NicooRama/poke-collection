import {CollectionVariant} from "./collection.interface";
import shadow from "./assets/shadow.png";
import purified from "./assets/purified.png";
import raid from "./assets/raid.png";
import lucky from "./assets/lucky.png";
import home from "./assets/home.svg";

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
}
