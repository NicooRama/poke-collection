/** @jsxImportSource @emotion/react */
import { IconButton } from '@consus/react-ui-v2';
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
