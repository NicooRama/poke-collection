import React from 'react';
import {fontAwesomeToIcon, icons, Sidebar, useActiveSidebarButton} from '@consus/react-ui';
import {useLocation} from 'react-router-dom';
import {useLoggedIn} from "../authentication/authentication.hooks";
import {useIsAdmin} from "../authentication/role/role.hooks";
import {faCubes, faFilter, faGamepad, faIdBadge, faKey, faLink, faList, faShoppingCart, faStar} from '@fortawesome/free-solid-svg-icons';
import {Donation} from "../shared/components/donation-button/donation.utils";
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import {useRouteNames} from "./hooks/useRouteNames";
import {LangSelector} from "./components/LangSelector/LangSelector";

const StyledSidebar = styled(Sidebar)`
    
`

export const PokeCollectionSidebar = () => {
    const {t} = useTranslation();
    const {pathname} = useLocation();
    const isLoggedIn = useLoggedIn();
    const [isAdmin] = useIsAdmin();
    const {go} = useRouteNames();

    const sections = [
        {
            title: '',
            buttons: isLoggedIn ? [
                {
                    id: 'collections',
                    to: '/colecciones',
                    label: 'Colecciones',
                    icon: {
                        viewBox: '0 0 24 24',
                        path: 'M19,14h-1v-1h-2v-2.184c1.161-0.414,2-1.514,2-2.816V5c0-1.654-1.346-3-3-3H8C6.346,2,5,3.346,5,5v3 c0,1.302,0.839,2.402,2,2.816V13H5c-1.657,0-3,1.343-3,3v2c0,1.657,1.343,3,3,3h13v-1h1c1.657,0,3-1.343,3-3S20.657,14,19,14z M8,18 H7v1H5v-1H4v-2h1v-1h2v1h1V18z M14,13H9v-2h5V13z M15,9H8C7.448,9,7,8.551,7,8V5c0-0.551,0.448-1,1-1h7c0.552,0,1,0.449,1,1v3 C16,8.551,15.552,9,15,9z M19,18c-0.552,0-1-0.448-1-1c0-0.552,0.448-1,1-1s1,0.448,1,1C20,17.552,19.552,18,19,18z',
                        stroke: 'none'
                    },
                },
                {
                    id: 'home',
                    to: '/pokes',
                    label: 'Pokemones',
                    icon: {
                        viewBox: '0 0 24 24',
                        path: 'M19,14h-1v-1h-2v-2.184c1.161-0.414,2-1.514,2-2.816V5c0-1.654-1.346-3-3-3H8C6.346,2,5,3.346,5,5v3 c0,1.302,0.839,2.402,2,2.816V13H5c-1.657,0-3,1.343-3,3v2c0,1.657,1.343,3,3,3h13v-1h1c1.657,0,3-1.343,3-3S20.657,14,19,14z M8,18 H7v1H5v-1H4v-2h1v-1h2v1h1V18z M14,13H9v-2h5V13z M15,9H8C7.448,9,7,8.551,7,8V5c0-0.551,0.448-1,1-1h7c0.552,0,1,0.449,1,1v3 C16,8.551,15.552,9,15,9z M19,18c-0.552,0-1-0.448-1-1c0-0.552,0.448-1,1-1s1,0.448,1,1C20,17.552,19.552,18,19,18z',
                        stroke: 'none'
                    },
                },
                {
                    id: 'pokedexes',
                    to: '/pokedexes',
                    label: 'Pokedexes',
                    icon: fontAwesomeToIcon(faList),
                },
                {
                    id: 'games',
                    to: '/juegos',
                    label: 'Pokédex por juego',
                    icon: fontAwesomeToIcon(faGamepad),
                },
                {
                    id: 'providers',
                    to: '/proveedores',
                    label: 'Proveedores',
                    icon: fontAwesomeToIcon(faShoppingCart),
                },
                {
                    id: 'pokeballs',
                    to: '/pokeballs',
                    label: 'Pokeballs',
                    icon: fontAwesomeToIcon(faShoppingCart),
                },
                {
                    id: 'pokemon-pokeballs',
                    to: '/pokemon-pokeballs',
                    label: 'Pokeballs por Pokémon',
                    icon: fontAwesomeToIcon(faList),
                },
                {
                    id: 'pokemon-forms',
                    to: '/pokemon-forms',
                    label: 'Formas de Pokémon',
                    icon: fontAwesomeToIcon(faList),
                },
                {
                    id: 'api-keys',
                    to: '/api-keys',
                    label: 'API Keys',
                    icon: fontAwesomeToIcon(faKey),
                },
                // Backoffice section, only visible to administrators.
                ...(isAdmin ? [{
                    id: 'tomy-variants',
                    to: '/tomy-variants',
                    label: 'Variantes Tomy',
                    icon: fontAwesomeToIcon(faCubes),
                }] : []),
            ] : []
        },
        {
            title: t('sidebar.goSection.title'),
            buttons: [
                {
                    id: 'go-pokemon-filters',
                    to: go.pokemonFilters,
                    label: t('sidebar.goSection.pokemonFilters'),
                    icon: fontAwesomeToIcon(faFilter),
                },
                {
                    id: 'go-friend-filters',
                    to: go.friendFilters,
                    label: t('sidebar.goSection.friendFilters'),
                    icon: fontAwesomeToIcon(faFilter),
                },
                {
                    id: 'go-recommended',
                    to: go.recommendedSites,
                    label: t('sidebar.goSection.sites'),
                    icon: fontAwesomeToIcon(faLink),
                },
                {
                    id: 'go-rank',
                    to: go.pvpRanksRequirements,
                    label: t('sidebar.goSection.battleRequirements'),
                    icon: fontAwesomeToIcon(faStar),
                },
                {
                    id: 'go-pvp-info',
                    to: go.pvpInfo,
                    label: t('sidebar.goSection.pvpInfo'),
                    icon: fontAwesomeToIcon(faList),
                },
                {
                    id: 'go-event-checklist',
                    to: '/go/event-checklist',
                    label: "Event checklist",
                    icon: fontAwesomeToIcon(faList),
                },
                {
                    id: 'go-month-events',
                    to: '/go/eventos-del-mes',
                    label: "Eventos del mes",
                    icon: fontAwesomeToIcon(faList),
                },
                {
                    id: 'go-current-month-events',
                    to: '/go/eventos-del-mes/actual',
                    label: "Eventos del mes actual",
                    icon: fontAwesomeToIcon(faList),
                },
                {
                    id: 'go-next-month-events',
                    to: '/go/eventos-del-mes/siguiente',
                    label: "Eventos del mes siguiente",
                    icon: fontAwesomeToIcon(faList),
                },
                {
                    id: 'go-dynamax',
                    to: '/go/dynamax',
                    label: 'Pokémon Dynamax',
                    icon: fontAwesomeToIcon(faList),
                },
                {
                    id: 'go-shadow',
                    to: '/go/shadow',
                    label: 'Pokémon Shadow',
                    icon: fontAwesomeToIcon(faList),
                }
            ]
        },
        //TODO: fixear y modularizar, no funciona bien
        // {
        //     title: 'Contacto',
        //     buttons: [
        //         {
        //             id: 'contact',
        //             to: '/contacto',
        //             icon: fontAwesomeToIcon(faIdBadge),
        //             label: 'Contacto',
        //         },
        //     ]
        // }
    ]

    const buttons = sections.map((section) => section.buttons).reduce((accum, actual) => [...accum, ...actual], []);

    const homeButton = buttons.find(button => button.id === 'home');
    const active = useActiveSidebarButton(buttons);

    const getActive = () => pathname === "/" ? homeButton?.id : active;

    const langButton = {
        id: 'lang',
        type: 'custom',
        render: <LangSelector />
    }

    const donationButton = {
        id: 'donation',
        label: t('header.donation'),
        to: Donation.link,
        icon: Donation.icon,
        type: 'button'
    }

    const topButtons = isLoggedIn ? [
        langButton,
        {
            id: 'logout',
            label: t('header.logout'),
            to: '/salir',
            icon: icons.logout,
            type: 'link'
        },
        donationButton,
    ] : [
        langButton,
        {
            id: 'signIn',
            label: t('header.signIn'),
            to: '/ingresar',
            icon: icons.user,
            type: 'link'
        },
        {
            id: 'signUp',
            label: t('header.signUp'),
            to: '/registrarse',
            icon: icons.signUp,
            type: 'link'
        },
        donationButton,
    ]


    return (
        <StyledSidebar sections={sections}
                 active={getActive()}
                 topButtons={topButtons as any}
                 isLoggedIn={isLoggedIn}/>
    )
}
