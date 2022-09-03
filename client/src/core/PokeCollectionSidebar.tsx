import React from 'react';
import {icons, Sidebar, useActiveSidebarButton} from '@consus/react-ui-v2';
import { useLocation } from 'react-router-dom';
import {getStoredApiKey} from "../authorization/authorization.service";

export const PokeCollectionSidebar = () => {
    const {pathname} = useLocation();
    const isLoggedIn = !!getStoredApiKey();

    const sections = [
        {
            title: '',
            buttons: isLoggedIn ? [
                {
                    id: 'home',
                    to: '/',
                    label: 'Pokemones',
                    icon: {viewBox: '', path: ''},
                },
                {
                    id: 'providers',
                    to: '/proveedores',
                    label: 'Proveedores',
                    icon: {viewBox: '', path: ''},
                },
            ] : []
        },
    ]

    const topButtons = !isLoggedIn ? [
        {
            id: 'signIn',
            label: 'Acceder',
            to: '/ingresar',
            icon: icons.user,
        },
    ] : [];

    const buttons = sections.map((section) => section.buttons).reduce((accum, actual) => [...accum, ...actual], []);

    const homeButton = buttons.find(button => button.id === 'home');

    const active = useActiveSidebarButton(buttons);

    const getActive = () => pathname === "/" ? homeButton?.id : active;

    return (
        <Sidebar sections={sections}
                 topButtons={topButtons}
                 active={getActive()}
                 isLoggedIn={isLoggedIn} />
    )
}
