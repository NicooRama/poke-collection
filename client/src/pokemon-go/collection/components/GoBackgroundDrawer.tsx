import {useMemo, useState} from 'react';
import {Drawer, SearchField} from '@consus/react-ui';
import {GoBackground} from '../goCollection.interface';
import {backgroundStyle} from '../goCollection.slots';
import styles from './GoBackgroundDrawer.module.css';

export interface GoBackgroundProgress {
    owned: number;
    total: number;
}

interface GoBackgroundDrawerProps {
    open: boolean;
    onClose: () => void;
    backgrounds: GoBackground[];
    selectedKey?: string;
    progress: Record<string, GoBackgroundProgress>;
    onSelect: (background?: GoBackground) => void;
}

const SECTIONS: { kind: GoBackground['kind'], title: string }[] = [
    {kind: 'special', title: 'Especiales'},
    {kind: 'location', title: 'Lugares'},
];

const normalize = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/**
 * El filtro de fondo: cada fondo con su imagen, porque por el nombre solo
 * ("Radiance", "Umbra", "X"...) no se reconocen.
 */
export const GoBackgroundDrawer = ({open, onClose, backgrounds, selectedKey, progress, onSelect}: GoBackgroundDrawerProps) => {
    const [search, setSearch] = useState('');

    const visible = useMemo(() => {
        const term = normalize(search.trim());
        if (!term) return backgrounds;
        return backgrounds.filter(background => normalize(`${background.name} ${background.location || ''} ${background.period || ''}`).includes(term));
    }, [backgrounds, search]);

    const select = (background?: GoBackground) => {
        onSelect(background);
        onClose();
    };

    return (
        <Drawer open={open} onClose={onClose} width={520} title={'Filtrar por fondo'}>
            <div className={styles.content}>
                <SearchField value={search} onChange={setSearch} placeholder={'Buscar fondo, lugar o fecha…'}
                             width={'100%'}/>

                <button type={'button'}
                        className={styles.none}
                        data-selected={!selectedKey}
                        onClick={() => select(undefined)}>
                    Sin filtro de fondo
                </button>

                {SECTIONS.map(({kind, title}) => {
                    const items = visible.filter(background => background.kind === kind);
                    if (!items.length) return null;
                    return (
                        <section key={kind} className={styles.section}>
                            <h3 className={styles.sectionTitle}>{title}</h3>
                            <div className={styles.grid}>
                                {items.map(background => {
                                    const {owned = 0, total = 0} = progress[background.key] || {};
                                    return (
                                        <button key={background.key}
                                                type={'button'}
                                                className={styles.card}
                                                data-selected={background.key === selectedKey}
                                                data-complete={total > 0 && owned === total}
                                                onClick={() => select(background)}
                                                aria-pressed={background.key === selectedKey}>
                                            <span className={styles.preview}
                                                  style={backgroundStyle(background, 16 / 9)}/>
                                            <span className={styles.info}>
                                                <span className={styles.name}>{background.name}</span>
                                                {background.period && <span className={styles.period}>{background.period}</span>}
                                                <span className={styles.count}>{owned}/{total} pokémon</span>
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </section>
                    );
                })}

                {!visible.length && <p className={styles.empty}>Ningún fondo coincide con “{search}”.</p>}
            </div>
        </Drawer>
    );
};
