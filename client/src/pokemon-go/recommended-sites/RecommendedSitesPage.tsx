import {AutoGrid, Card, Heading, PageContainer, PageHeaderBar, PageHeaderRow, PageHeaderTitle, Text} from '@consus/react-ui';
import {faArrowUpRightFromSquare} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import styles from './RecommendedSitesPage.module.css';

interface RecommendedSite {
    name: string;
    url: string;
    icon: string;
    description: string;
}

/* La descripción no estaba: la tarjeta era un favicon y un nombre, y para saber
   qué había del otro lado había que abrir el sitio. */
const RECOMMENDED_SITES: RecommendedSite[] = [
    {
        name: 'Leek Duck',
        url: 'https://leekduck.com/',
        icon: 'https://leekduck.com/assets/img/favicon/favicon-32x32.png',
        description: 'Calendario de eventos, jefes de incursión y huevos vigentes.',
    },
    {
        name: 'PvPoke',
        url: 'https://pvpoke.com/rankings/all/1500/overall/',
        icon: 'https://pvpoke.com/img/themes/sunflower/favicon.png',
        description: 'Rankings y simulador de combate para las ligas de PvP.',
    },
    {
        name: 'Pokémon GO Hub',
        url: 'https://pokemongohub.net/',
        icon: 'https://pokemongohub.net/wp-content/uploads/2020/11/cropped-favicon-g0-hub-32x32.png',
        description: 'Noticias, guías y análisis del juego.',
    },
    {
        name: 'Pokebattler',
        url: 'https://www.pokebattler.com/',
        icon: 'https://www.pokebattler.com/favicon-16x16.png',
        description: 'Qué equipo llevar a cada incursión y cuánta gente hace falta.',
    },
    {
        name: 'Gamepress',
        url: 'https://gamepress.gg/pokemongo',
        icon: 'https://gamepress.gg/pokemongo/sites/pokemongo/files/pogo-favicon.png',
        description: 'Tablas de referencia: mejores atacantes, movimientos, IVs.',
    },
];

/**
 * Los sitios de referencia de Pokémon GO.
 *
 * ─── Qué cambió ──────────────────────────────────────────────────────────────
 * · Tiene `<h1>`. El título era un `Text size="lg"`.
 * · Cada tarjeta dice de qué es el sitio. Eran un favicon de 32px y un nombre.
 * · Los enlaces avisan que abren en otra pestaña. Tenían `target="_blank"` sin
 *   `rel="noreferrer"` —el sitio de destino recibía la referencia a esta ventana
 *   por `window.opener`— y nada advertía que se salía de la app.
 * · Las tarjetas dejaron de tener alto fijo. `grid-auto-rows: 200px` las forzaba
 *   a 200px en desktop y 100px en mobile, sin relación con lo que llevan adentro.
 * · El `map` no tenía `key`.
 */
export const RecommendedSitesPage = () => (
    <PageContainer rhythm={'none'} className={styles.page} data-testid={'pokemon-go-home'}>
        <PageHeaderBar>
            <PageHeaderRow align={'end'}>
                <PageHeaderTitle title={'Sitios recomendados'}
                                 subtitle={'Referencias de la comunidad para jugar a Pokémon GO'}/>
            </PageHeaderRow>
        </PageHeaderBar>

        <div className={styles.body}>
            <AutoGrid minItemWidth={240} gap={'md'}>
                {RECOMMENDED_SITES.map((site) => (
                    <Card as={'article'} interactive={true} key={site.url} className={styles.card}>
                        <div className={styles.head}>
                            {/* El favicon es decorativo: el nombre está al lado. */}
                            <img className={styles.icon} src={site.icon} alt={''}/>
                            <Heading level={2} size={'sm'} lines={2}>
                                <a className={styles.link}
                                   href={site.url}
                                   target={'_blank'}
                                   rel={'noreferrer'}>
                                    {site.name}
                                    <FontAwesomeIcon className={styles.external}
                                                     icon={faArrowUpRightFromSquare}
                                                     aria-label={'(se abre en otra pestaña)'}/>
                                </a>
                            </Heading>
                        </div>

                        <Text size={'sm'} color={'muted'}>{site.description}</Text>
                    </Card>
                ))}
            </AutoGrid>
        </div>
    </PageContainer>
);
