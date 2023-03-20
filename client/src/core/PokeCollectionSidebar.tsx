import React from 'react';
import {Sidebar, useActiveSidebarButton} from '@consus/react-ui-v2';
import { useLocation } from 'react-router-dom';
import {useLoggedIn} from "../authentication/authentication.hooks";

export const PokeCollectionSidebar = () => {
    const {pathname} = useLocation();
    const isLoggedIn = useLoggedIn();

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

    const buttons = sections.map((section) => section.buttons).reduce((accum, actual) => [...accum, ...actual], []);

    const homeButton = buttons.find(button => button.id === 'home');

    const active = useActiveSidebarButton(buttons);

    const getActive = () => pathname === "/" ? homeButton?.id : active;

    return (
        <Sidebar sections={sections}
                 active={getActive()}
                 logoutLink={'/salir'}
                 isLoggedIn={isLoggedIn} />
    )
}
