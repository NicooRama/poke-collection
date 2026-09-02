import {useEffect, useRef, useState} from 'react';
import styled from 'styled-components';
import {design} from '../game.design';
import {PlayableGame} from '../game.interface';

const Wrapper = styled.div`
    position: relative;
`;

const Trigger = styled.button`
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 8px 13px 8px 9px;
    border: 1px solid ${design.borderControl};
    background: ${design.selectBg};
    border-radius: 999px;
    cursor: pointer;
    font-family: inherit;
`;

/** Pokébola simplificada: disco naranja con la banda blanca al medio. */
const Ball = styled.span`
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: linear-gradient(180deg, ${design.accentLight}, ${design.accentDeep});
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    flex: 0 0 auto;
`;

const BallBand = styled.span`
    width: 26px;
    height: 2px;
    background: ${design.white};
`;

const Labels = styled.span`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    line-height: 1.15;
`;

const Kicker = styled.span`
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.1em;
    color: ${design.textFaint};
`;

const Value = styled.span`
    font-size: 14px;
    font-weight: 800;
    color: ${design.text};
    white-space: nowrap;
`;

const Caret = styled.span`
    font-size: 11px;
    color: ${design.textFaint};
    margin-left: 2px;
`;

const Clear = styled.span`
    margin-left: 2px;
    padding: 0 2px;
    font-size: 11px;
    font-weight: 800;
    color: ${design.textFaint};
    cursor: pointer;

    &:hover {
        color: ${design.text};
    }
`;

const Menu = styled.div`
    position: absolute;
    top: calc(100% + 6px);
    left: 0;
    z-index: 10;
    min-width: 260px;
    max-height: 320px;
    overflow-y: auto;
    padding: 6px;
    background: ${design.white};
    border: 1px solid ${design.borderControl};
    border-radius: 14px;
    box-shadow: 0 18px 40px -20px rgba(22, 24, 26, 0.45);
`;

const Option = styled.button<{ $active: boolean }>`
    display: flex;
    width: 100%;
    align-items: baseline;
    gap: 8px;
    padding: 8px 10px;
    border: none;
    border-radius: 9px;
    cursor: pointer;
    font-family: inherit;
    text-align: left;
    background: ${({$active}) => ($active ? design.regionActiveBg : 'transparent')};
    color: ${({$active}) => ($active ? design.accentText : design.text)};

    &:hover {
        background: ${({$active}) => ($active ? design.regionActiveBg : design.inputBg)};
    }
`;

const OptionName = styled.span`
    font-size: 13px;
    font-weight: 800;
`;

const OptionDex = styled.span`
    font-size: 11px;
    font-weight: 700;
    color: ${design.textFaint};
`;

interface Props {
    games: PlayableGame[];
    selected?: PlayableGame;
    onSelect: (game: PlayableGame) => void;
    compact?: boolean;
    /** El comparador tiene varios selectores y los numera ("JUEGO 2"). */
    kicker?: string;
    placeholder?: string;
    /** Cuando se puede vaciar el slot aparece una × al lado del valor. */
    onClear?: () => void;
}

export const GameSelectButton = ({games, selected, onSelect, compact, kicker = 'JUEGO', placeholder = 'Elegí un juego', onClear}: Props) => {
    const [open, setOpen] = useState(false);
    const wrapper = useRef<HTMLDivElement>(null);

    // Cerrar al clickear afuera: el menú es un popover propio, no un <select>.
    useEffect(() => {
        if (!open) return;
        const onDocumentClick = (event: MouseEvent) => {
            if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', onDocumentClick);
        return () => document.removeEventListener('mousedown', onDocumentClick);
    }, [open]);

    const label = selected
        ? compact ? selected.name : `${selected.name} · ${selected.pokedexName}`
        : placeholder;

    return (
        <Wrapper ref={wrapper}>
            <Trigger type={'button'} onClick={() => setOpen(!open)}>
                <Ball><BallBand/></Ball>
                <Labels>
                    <Kicker>{kicker}</Kicker>
                    <Value>{label}</Value>
                </Labels>
                {onClear && selected ? (
                    <Clear
                        role={'button'}
                        title={'Quitar este juego'}
                        onClick={(event) => {
                            // El trigger es un <button>, así que la × no puede
                            // ser otro botón: se corta la propagación para que
                            // el click no abra el menú.
                            event.stopPropagation();
                            onClear();
                        }}
                    >
                        ✕
                    </Clear>
                ) : (
                    <Caret>▾</Caret>
                )}
            </Trigger>
            {open && (
                <Menu>
                    {games.map((game) => (
                        <Option
                            key={game.key}
                            type={'button'}
                            $active={game.key === selected?.key}
                            onClick={() => {
                                onSelect(game);
                                setOpen(false);
                            }}
                        >
                            <OptionName>{game.name}</OptionName>
                            <OptionDex>{game.pokedexName}</OptionDex>
                        </Option>
                    ))}
                </Menu>
            )}
        </Wrapper>
    );
};
