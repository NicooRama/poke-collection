import { IconButton } from '@consus/react-ui';
import {Donation} from "./donation.utils";

const openLink = () => {
    window.open(Donation.link, '_blank')
}

const onMiddleClick = (event: any) => {
    if (event.nativeEvent.button === 1) {
        openLink()
    }
}


export const DonationButton = () => {
    return (<IconButton onClick={openLink} onMouseOver={onMiddleClick} icon={Donation.icon}>{Donation.text}</IconButton>)
};
