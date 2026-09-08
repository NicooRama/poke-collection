import {Fragment} from 'react';
import {Card, Collapse, Divider, fontAwesomeToIcon, Icon, Overline, Text} from '@consus/react-ui';
import {faStar as StarSolid} from "@fortawesome/free-solid-svg-icons";

import {Provider} from "../../providers/provider.interface";
import {displayPokemon, isIn} from "../pokemon.utils";
import {Group} from "../../groups/group.interface";
import styles from "./PokemonProvidersDetails.module.css";

interface Props {
    providers: Provider[];
    group?: Group;
}

const getPrice = ({price, country}: any) => {
    if (!price) return '';
    const lowerCountry = country.toLowerCase();
    if (price < 2000 && lowerCountry !== 'argentina' && lowerCountry !== 'arg') {
        return `US $${price}`
    }
    return `AR $${price}`
}

export const PokemonProvidersDetails = ({group, providers}: Props) => {
    return (<>
        <Overline tag={'h3'}>Proveedores</Overline>
        <Card className={styles.providersCard}>
            {
                providers.map((provider, index) => (
                    <Fragment key={provider._id ?? index}>
                        <Collapse initialOpen={true} title={() => <Text size={'md'}
                                                                        color={provider.name ? undefined : 'muted'}>{provider.name || '(no especificado)'}</Text>}>
                            <div className={styles.providerOptions}>
                                {provider.options.map((option, optionIndex) => (
                                    <Fragment key={optionIndex}>
                                        <div className={styles.optionLinkContainer}>
                                            <a className={styles.optionLink} href={option.link}>Opción {optionIndex + 1}</a>
                                            {
                                                group &&
                                                <div className={styles.pokemonsContainer}>{group.pokemons?.map((pokemon: any) =>
                                                    <Text key={pokemon.name} size={'sm'} weight={isIn(option.pokemons as any, pokemon) ? 'bold' : undefined}>{displayPokemon(pokemon)}</Text>)}
                                                </div>
                                            }
                                        </div>
                                        <Text size={'md'} weight={'bold'}>{getPrice(option)}</Text>
                                        <Text size={'sm'}>{option.country}</Text>
                                        {
                                            option.favorite &&
                                            <Icon icon={fontAwesomeToIcon(StarSolid)} intent={'warning'}/>
                                        }
                                    </Fragment>
                                ))}
                            </div>
                        </Collapse>
                        {index < providers.length - 1 && <Divider/>}
                    </Fragment>
                ))
            }
        </Card>
    </>)
};
