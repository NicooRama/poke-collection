import styled from 'styled-components';
import {design, mobile} from '../game.design';
import {ZoneProgress} from '../game.filters';

/**
 * Una sola lista de zonas con dos formas, como en los dos artboards del diseño:
 * columna fija de 224px en escritorio, tira horizontal scrolleable en mobile.
 * Se resuelve con CSS y no duplicando el markup, así el estado no se bifurca.
 */
const Nav = styled.nav`
    flex: 0 0 224px;
    padding: 24px 20px;
    border-right: 1px solid ${design.border};
    background: ${design.sidebarBg};
    display: flex;
    flex-direction: column;
    gap: 10px;

    ${mobile} {
        flex: 0 0 auto;
        flex-direction: row;
        gap: 8px;
        padding: 12px 16px;
        border-right: none;
        border-bottom: 1px solid ${design.border};
        overflow-x: auto;
        scrollbar-width: none;

        &::-webkit-scrollbar {
            display: none;
        }
    }
`;

const Title = styled.div`
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: ${design.textFaint};
    padding-left: 2px;

    ${mobile} {
        display: none;
    }
`;

const Zone = styled.button<{ $active: boolean }>`
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 7px;
    padding: 9px 11px 10px;
    border-radius: 11px;
    cursor: pointer;
    font-family: inherit;
    text-align: left;
    overflow: hidden;
    border: 1px solid ${({$active}) => ($active ? design.accent : design.borderCard)};
    background: ${({$active}) => ($active ? design.regionActiveBg : design.white)};
    color: ${({$active}) => ($active ? design.accentText : design.textBody)};

    ${mobile} {
        flex: 0 0 auto;
        flex-direction: row;
        align-items: center;
        gap: 6px;
        padding: 7px 12px 8px;
        border-radius: 10px;
    }
`;

const Head = styled.span`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;

    ${mobile} {
        width: auto;
        gap: 6px;
    }
`;

const Name = styled.span`
    font-size: 13px;
    font-weight: 800;
    white-space: nowrap;

    ${mobile} {
        font-size: 12px;
    }
`;

const Count = styled.span`
    font-size: 11px;
    font-weight: 700;
    opacity: 0.65;
    font-variant-numeric: tabular-nums;
`;

const Track = styled.span`
    width: 100%;
    height: 3px;
    border-radius: 2px;
    background: ${design.track};
    overflow: hidden;
    display: block;

    /* En la tira horizontal la barra pasa a ser un subrayado del botón. */
    ${mobile} {
        position: absolute;
        left: 0;
        bottom: 0;
        height: 2px;
        border-radius: 0;
        background: none;
    }
`;

const Bar = styled.span<{ $percent: number }>`
    display: block;
    height: 3px;
    background: ${design.accent};
    width: ${({$percent}) => $percent}%;

    ${mobile} {
        height: 2px;
    }
`;

interface Props {
    zones: ZoneProgress[];
    selected: string;
    /** Sin sesión no hay progreso: la lista queda como navegación por zona. */
    showProgress?: boolean;
    onSelect: (zone: string) => void;
}

export const ZoneNav = ({zones, selected, showProgress = true, onSelect}: Props) => (
    <Nav>
        <Title>{showProgress ? 'Progreso por zona' : 'Zonas'}</Title>
        {zones.map((zone) => (
            <Zone
                key={zone.name}
                type={'button'}
                $active={zone.name === selected}
                onClick={() => onSelect(zone.name)}
            >
                <Head>
                    <Name>{zone.name}</Name>
                    <Count>{showProgress ? `${zone.caught}/${zone.total}` : zone.total}</Count>
                </Head>
                {showProgress && <Track><Bar $percent={zone.percent}/></Track>}
            </Zone>
        ))}
    </Nav>
);
