import {ReactNode} from 'react';
import {
    AppSidebar,
    Button,
    ButtonProps,
    fontAwesomeToIcon,
    Icon,
    LinkButton,
    SidebarAccountPanel,
    SidebarNavSection,
    useActiveSidebarButton,
    useIsMobile,
    useSidebar,
} from '@consus/react-ui';
import {useLocation} from 'react-router-dom';
import {useLoggedIn, useUserData} from "../authentication/authentication.hooks";
import {useIsAdmin} from "../authentication/role/role.hooks";
import {
    faCalendarDay,
    faCalendarDays,
    faCalendarPlus,
    faCubes,
    faExpand,
    faFilter,
    faGamepad,
    faKey,
    faLayerGroup,
    faLink,
    faListCheck,
    faMask,
    faPaw,
    faRankingStar,
    faRightLeft,
    faShapes,
    faShieldHalved,
    faStore,
    faTableList,
    faUserGroup,
} from '@fortawesome/free-solid-svg-icons';
import {Donation} from "../shared/components/donation-button/donation.utils";
import {useTranslation} from 'react-i18next';
import {useRouteNames} from "./hooks/useRouteNames";
import {LangSelector} from "./components/LangSelector/LangSelector";
import {basename} from "../basename";
import styles from './PokeCollectionSidebar.module.css';

/**
 * Tiene que coincidir con el `desktopBreakpoint` de `AppSidebar` (su default),
 * porque el pie decide con esto si dibujarse en modo riel.
 */
const DESKTOP_BREAKPOINT = 1024;

const donationIcon = fontAwesomeToIcon(Donation.icon);

/**
 * `ButtonProps` extiende las props de `<button>`, que no declara `target` ni
 * `rel`. El `Button` reenvía al elemento todo lo que no consume, así que sobre un
 * `asChild="a"` llegan igual al `<a>`; el cast es solo para el tipo.
 */
const newTab = {target: '_blank', rel: 'noreferrer'} as Partial<ButtonProps>;

/**
 * Consola portátil. Se llamaba `pokeballIcon` y lo usaban Colecciones y
 * Pokemones, pero no es una pokébola: es una Pokédex, que es justo lo que
 * nombra la entrada donde se usa ahora.
 */
const pokedexIcon = {
    viewBox: '0 0 24 24',
    path: 'M19,14h-1v-1h-2v-2.184c1.161-0.414,2-1.514,2-2.816V5c0-1.654-1.346-3-3-3H8C6.346,2,5,3.346,5,5v3 c0,1.302,0.839,2.402,2,2.816V13H5c-1.657,0-3,1.343-3,3v2c0,1.657,1.343,3,3,3h13v-1h1c1.657,0,3-1.343,3-3S20.657,14,19,14z M8,18 H7v1H5v-1H4v-2h1v-1h2v1h1V18z M14,13H9v-2h5V13z M15,9H8C7.448,9,7,8.551,7,8V5c0-0.551,0.448-1,1-1h7c0.552,0,1,0.449,1,1v3 C16,8.551,15.552,9,15,9z M19,18c-0.552,0-1-0.448-1-1c0-0.552,0.448-1,1-1s1,0.448,1,1C20,17.552,19.552,18,19,18z',
    stroke: 'none',
};

/**
 * Pokébola. No hay una en FontAwesome free ni en el juego de iconos de la
 * librería, y es el símbolo obvio para la sección de pokébolas.
 *
 * `Icon` renderiza UN solo `<path>` con `fill="currentColor"` y sin
 * `fill-rule`, así que los huecos salen del relleno *nonzero*: cada subpath que
 * tiene que restar va en sentido antihorario (el aro interior) y los que suman
 * van en horario. Las bandas laterales llegan hasta el borde interno del aro
 * para fundirse con él sin sobresalir.
 *
 * Los trazos son de 2 unidades para igualar el peso de los iconos `solid` de
 * FontAwesome que tiene al lado; con el aro más fino se veía descolgada.
 */
const pokeballIcon = {
    viewBox: '0 0 24 24',
    path: 'M2,12 A10,10 0 0,1 22,12 A10,10 0 0,1 2,12 Z'
        + ' M4,12 A8,8 0 0,0 20,12 A8,8 0 0,0 4,12 Z'
        + ' M4,10.7 H8 V13.3 H4 Z'
        + ' M16,10.7 H20 V13.3 H16 Z'
        + ' M8.7,12 A3.3,3.3 0 0,1 15.3,12 A3.3,3.3 0 0,1 8.7,12 Z',
    stroke: 'none',
};

/**
 * Pie del sidebar.
 *
 * `AppSidebar` trae un pie propio con la cuenta y el cerrar sesión, pero pasarle
 * `footer` lo reemplaza entero, así que el panel de cuenta se compone acá a mano
 * junto con las dos cosas que antes vivían en la barra superior: el selector de
 * idioma y el botón de donación. En el sidebar viejo esas dos iban como
 * `topButtons`, prop que `AppSidebar` no tiene — en escritorio ya no dibuja
 * ninguna barra superior.
 *
 * `rail` y `onNavigate` los pide `SidebarAccountPanel` y `AppSidebar` se los pasa
 * solo a su pie por default; acá se reconstruyen con el mismo criterio que usa
 * el componente: riel es "colapsado y no estamos en mobile", y navegar cierra el
 * drawer únicamente cuando el drawer existe.
 */
const SidebarFooter = () => {
    const {t} = useTranslation();
    const {collapsed, close} = useSidebar();
    const isMobile = useIsMobile(DESKTOP_BREAKPOINT);
    const isLoggedIn = useLoggedIn();
    const userData = useUserData();

    const rail = collapsed && !isMobile;
    const onNavigate = () => {
        if (isMobile) close();
    };

    return (
        <div className={styles.footer}>
            {/* {!rail && <LangSelector/>} */}
            {/* Cafecito es un sitio externo: va como `<a>` real y no como `LinkButton`,
                que navega con el router. */}
            {/* <Button asChild={'a'}
                    href={Donation.link}
                    {...newTab}
                    size={'sm'}
                    variant={'outline'}
                    intent={'brand'}
                    fullWidth={!rail}
                    iconOnly={rail}
                    title={rail ? t('header.donation') : undefined}
                    aria-label={rail ? t('header.donation') : undefined}
                    iconStart={<Icon icon={donationIcon} width={16} height={16} style={{color: 'inherit'}}/>}>
                {rail ? undefined : t('header.donation')}
            </Button> */}
            {/* `SidebarAccountPanel` solo ofrece entrar; el alta se agrega al lado. */}
            {!isLoggedIn && !rail &&
                <LinkButton to={'/registrarse'} onClick={onNavigate} size={'sm'} variant={'ghost'}
                            intent={'neutral'} fullWidth={true}>
                    {t('header.signUp')}
                </LinkButton>
            }
            <SidebarAccountPanel account={isLoggedIn ? {name: userData?.username ?? ''} : undefined}
                                 rail={rail}
                                 signInTo={'/ingresar'}
                                 signOutTo={'/salir'}
                                 onNavigate={onNavigate}/>
        </div>
    );
};

export const PokeCollectionSidebar = ({children}: {children?: ReactNode}) => {
    const {t} = useTranslation();
    const {pathname} = useLocation();
    const isLoggedIn = useLoggedIn();
    const [isAdmin] = useIsAdmin();
    const {go} = useRouteNames();

    /* Las dos pantallas de /juegos son las únicas de la sección principal que
     * son públicas, así que se sacan a una constante para poder mostrarlas solas
     * cuando no hay sesión. */
    const gamesItems = [
        {
            id: 'games',
            to: '/juegos',
            label: 'Pokédex por juego',
            icon: fontAwesomeToIcon(faGamepad),
        },
        {
            id: 'games-compare',
            to: '/juegos/comparar',
            label: 'Comparar juegos',
            icon: fontAwesomeToIcon(faRightLeft),
        },
    ];

    const sections: SidebarNavSection[] = [
        {
            id: 'main',
            title: t('sidebar.mainSection.title'),
            items: isLoggedIn ? [
                {
                    id: 'collections',
                    to: '/colecciones',
                    label: 'Colecciones',
                    icon: fontAwesomeToIcon(faLayerGroup),
                },
                {
                    id: 'home',
                    to: '/pokes',
                    label: 'Pokemones',
                    icon: fontAwesomeToIcon(faPaw),
                },
                {
                    id: 'pokedexes',
                    to: '/pokedexes',
                    label: 'Pokedexes',
                    icon: pokedexIcon,
                },
                ...gamesItems,
                {
                    id: 'providers',
                    to: '/proveedores',
                    label: 'Proveedores',
                    icon: fontAwesomeToIcon(faStore),
                },
                {
                    id: 'pokeballs',
                    to: '/pokeballs',
                    label: 'Pokeballs',
                    icon: pokeballIcon,
                },
                {
                    id: 'pokemon-pokeballs',
                    to: '/pokemon-pokeballs',
                    label: 'Pokeballs por Pokémon',
                    icon: fontAwesomeToIcon(faTableList),
                },
                {
                    id: 'pokemon-forms',
                    to: '/pokemon-forms',
                    label: 'Formas de Pokémon',
                    icon: fontAwesomeToIcon(faShapes),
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
            ] : gamesItems
        },
        {
            id: 'go',
            title: t('sidebar.goSection.title'),
            items: [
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
                    icon: fontAwesomeToIcon(faUserGroup),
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
                    icon: fontAwesomeToIcon(faRankingStar),
                },
                {
                    id: 'go-pvp-info',
                    to: go.pvpInfo,
                    label: t('sidebar.goSection.pvpInfo'),
                    icon: fontAwesomeToIcon(faShieldHalved),
                },
                {
                    id: 'go-event-checklist',
                    to: '/go/event-checklist',
                    label: "Event checklist",
                    icon: fontAwesomeToIcon(faListCheck),
                },
                {
                    id: 'go-month-events',
                    to: '/go/eventos-del-mes',
                    label: "Eventos del mes",
                    icon: fontAwesomeToIcon(faCalendarDays),
                },
                {
                    id: 'go-current-month-events',
                    to: '/go/eventos-del-mes/actual',
                    label: "Eventos del mes actual",
                    icon: fontAwesomeToIcon(faCalendarDay),
                },
                {
                    id: 'go-next-month-events',
                    to: '/go/eventos-del-mes/siguiente',
                    label: "Eventos del mes siguiente",
                    icon: fontAwesomeToIcon(faCalendarPlus),
                },
                {
                    id: 'go-dynamax',
                    to: '/go/dynamax',
                    label: 'Pokémon Dynamax',
                    icon: fontAwesomeToIcon(faExpand),
                },
                {
                    id: 'go-shadow',
                    to: '/go/shadow',
                    label: 'Pokémon Shadow',
                    icon: fontAwesomeToIcon(faMask),
                }
            ]
        },
        //TODO: fixear y modularizar, no funciona bien
        // {
        //     id: 'contact',
        //     title: 'Contacto',
        //     items: [
        //         {
        //             id: 'contact',
        //             to: '/contacto',
        //             icon: fontAwesomeToIcon(faIdBadge),
        //             label: 'Contacto',
        //         },
        //     ]
        // }
    ];

    /* Sin sesión la sección principal se queda sin items, y `AppSidebar` dibuja
     * igual el título: un encabezado suelto sobre nada se lee como un grupo vacío
     * y no como un grupo que no aplica. */
    const visibleSections = sections.filter((section) => section.items.length > 0);

    const items = sections.flatMap((section) => section.items);
    const active = useActiveSidebarButton(items);

    const homeItem = items.find(item => item.id === 'home');
    const getActive = () => pathname === "/" ? homeItem?.id : active;

    return (
        <AppSidebar className={styles.styledSidebar}
                    sections={visibleSections}
                    brand={{
                        name: 'PokeCollection',
                        to: go.pvpInfo,
                        logo: <img className={styles.brandLogo}
                                   src={`${basename}/icons/favicon-196.png`}
                                   alt=""/>,
                    }}
                    active={getActive()}
                    footer={<SidebarFooter/>}>
            {children}
        </AppSidebar>
    );
};
