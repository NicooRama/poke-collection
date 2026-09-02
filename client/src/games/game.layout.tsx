import styled from 'styled-components';
import {design, mobile} from './game.design';

/**
 * Chrome compartido por las pantallas de /juegos (pokédex por juego y
 * comparador). Son los mismos bloques del diseño "Pokédex por juego": página
 * sobre el neutro cálido, cabecera blanca con títulos a la izquierda y selector
 * a la derecha, barra de herramientas con buscador + segmentado + chips, y el
 * cuerpo en grilla de tarjetas.
 *
 * Vive acá y no en cada página para que las dos pantallas no se separen visualmente
 * con el tiempo.
 */

/**
 * La pantalla fluye con el documento en vez de ser un frame de alto fijo con
 * scroll interno: el artboard del diseño es una maqueta de 1180x820, pero acá
 * vive dentro del layout de la app y no controla su propio alto.
 */
export const Page = styled.div`
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background: ${design.surface};
`;

export const Header = styled.header`
    background: ${design.white};
    border-bottom: 1px solid ${design.border};
`;

export const HeaderTop = styled.div`
    padding: 22px 32px 12px;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 32px;

    ${mobile} {
        flex-direction: column;
        gap: 16px;
        padding: 16px 16px 12px;
    }
`;

export const Titles = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
`;

export const Title = styled.h1`
    margin: 0;
    font-size: 26px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: ${design.text};

    ${mobile} {
        font-size: 21px;
    }
`;

export const Subtitle = styled.p`
    margin: 0;
    max-width: 560px;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.5;
    color: ${design.textMuted};

    ${mobile} {
        font-size: 13px;
    }
`;

export const HeaderRight = styled.div`
    display: flex;
    align-items: center;
    gap: 18px;
    flex: 0 0 auto;

    ${mobile} {
        width: 100%;
        justify-content: space-between;
        gap: 12px;
    }
`;

export const Counter = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    padding-left: 18px;
    border-left: 1px solid ${design.border};

    ${mobile} {
        padding-left: 0;
        border-left: none;
    }
`;

export const CounterText = styled.div`
    text-align: right;
    line-height: 1.05;
`;

export const CounterValue = styled.div`
    font-size: 22px;
    font-weight: 800;
    color: ${design.text};
    font-variant-numeric: tabular-nums;

    ${mobile} {
        font-size: 19px;
    }
`;

export const CounterTotal = styled.span`
    font-size: 13px;
    font-weight: 700;
    color: ${design.textFaint};
`;

export const CounterLabel = styled.div`
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: ${design.textFaint};
    text-transform: uppercase;
`;

export const Toolbar = styled.div`
    padding: 18px 32px 16px;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;

    ${mobile} {
        padding: 12px 16px;
        gap: 8px;
    }
`;

export const SearchRow = styled.div`
    display: contents;

    /* En mobile el buscador y el segmentado comparten una fila propia. */
    ${mobile} {
        display: flex;
        width: 100%;
        gap: 8px;
        align-items: center;
    }
`;

export const Search = styled.div`
    width: 280px;
    height: 40px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 13px;
    background: ${design.inputBg};
    border-radius: 11px;

    ${mobile} {
        width: auto;
        flex: 1;
        min-width: 0;
        height: 38px;
        padding: 0 12px;
    }
`;

export const SearchInput = styled.input`
    flex: 1;
    border: none;
    outline: none;
    background: none;
    font-family: inherit;
    font-size: 14px;
    font-weight: 600;
    color: ${design.text};
    min-width: 0;
`;

export const Segmented = styled.div`
    display: flex;
    padding: 3px;
    background: ${design.inputBg};
    border-radius: 11px;
    height: 40px;
    flex: 0 0 auto;

    ${mobile} {
        height: 38px;
    }
`;

export const Tab = styled.button<{ $active: boolean }>`
    padding: 0 15px;
    border: none;
    border-radius: 9px;
    cursor: pointer;
    font-family: inherit;
    font-size: 13px;
    font-weight: 800;
    white-space: nowrap;
    background: ${({$active}) => ($active ? design.white : 'transparent')};
    color: ${({$active}) => ($active ? design.text : design.textMuted)};
    box-shadow: ${({$active}) => ($active ? '0 1px 3px rgba(22,24,26,.12)' : 'none')};

    ${mobile} {
        padding: 0 12px;
    }
`;

export const Divider = styled.span`
    width: 1px;
    height: 26px;
    background: ${design.border};
    margin: 0 4px;

    ${mobile} {
        display: none;
    }
`;

/** En mobile los chips van en una tira horizontal en vez de envolverse. */
export const Chips = styled.div`
    display: contents;

    ${mobile} {
        display: flex;
        width: 100%;
        gap: 7px;
        overflow-x: auto;
        padding-bottom: 2px;
        scrollbar-width: none;

        &::-webkit-scrollbar {
            display: none;
        }
    }
`;

export const Chip = styled.button<{ $active: boolean }>`
    flex: 0 0 auto;
    padding: 7px 13px;
    border-radius: 999px;
    cursor: pointer;
    font-family: inherit;
    font-size: 12px;
    font-weight: 800;
    white-space: nowrap;
    border: 1px solid ${({$active}) => ($active ? design.text : design.borderControl)};
    background: ${({$active}) => ($active ? design.text : design.white)};
    color: ${({$active}) => ($active ? design.white : design.textBody)};
`;

// `flex: 1` + `stretch`: la columna de zonas llega hasta abajo aunque el listado
// sea corto, en vez de cortarse donde termina su último item.
export const Body = styled.div`
    flex: 1;
    display: flex;
    align-items: stretch;

    ${mobile} {
        flex-direction: column;
        align-items: stretch;
    }
`;

export const Main = styled.div`
    flex: 1;
    min-width: 0;
    padding: 24px 32px 40px;

    ${mobile} {
        padding: 14px 14px 88px;
    }
`;

// El artboard trae 2 columnas a 1180px; con auto-fill la grilla suma columnas
// en pantallas grandes en vez de estirar dos tarjetas gigantes.
export const CardGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
    gap: 14px;
    align-items: start;

    ${mobile} {
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
    }
`;

export const Empty = styled.div`
    padding: 64px 24px;
    text-align: center;
    color: ${design.textFaint};

    ${mobile} {
        padding: 48px 16px;
    }
`;

export const EmptyTitle = styled.div`
    font-size: 16px;
    font-weight: 800;
    color: ${design.text};
`;

export const EmptyText = styled.div`
    font-size: 13px;
    font-weight: 600;
    margin-top: 4px;
`;

/** Link con forma de chip, para saltar entre las dos pantallas de /juegos. */
export const ChipLink = styled.a`
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 9px 14px;
    height: 40px;
    box-sizing: border-box;
    border-radius: 11px;
    text-decoration: none;
    font-size: 12px;
    font-weight: 800;
    white-space: nowrap;
    border: 1px solid ${design.borderControl};
    background: ${design.white};
    color: ${design.textBody};

    &:hover {
        border-color: ${design.accent};
        color: ${design.accentText};
    }
`;

export const SearchIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={design.textFaint} strokeWidth="2.4" strokeLinecap="round">
        <circle cx="11" cy="11" r="7"/>
        <path d="M20 20l-4.5-4.5"/>
    </svg>
);
