import React from 'react';
import {Card, Text} from "@consus/react-ui";
import {FlexContainer, InteractiveRemoveButton} from "../../../../lib/@consus/react-ui/legacy";
import {FormInput, FormCheckbox} from '@consus/react-forms';
import {formatName, getPokemonImage} from "../../../../pokes/pokemon.utils";
import {PokemonImage} from "../../../../pokes/components/PokemonImage/PokemonImage";
import {EventPokemon} from "../../eventChecklists/eventChecklist.interface";
import styles from './EventPokemonFormCard.module.css';
import {cx} from '../../../../shared/styles/cx';

export interface EventPokemonFormCardProps {
    eventPokemon: EventPokemon;
    onRemove: () => void;
    name: string;
    "data-testid"?: string;
    children?: React.ReactNode;
}

export const EventPokemonFormCard = ({eventPokemon, name, onRemove, children, ...props}: EventPokemonFormCardProps) => {
    const baseName = name.endsWith('.') ? name.slice(0, -1) : name;
    const getName = (key: string) => `${baseName}.${key}`;
    return (<Card data-testid={"event-pokemon-form-card"}
                        {...props} className={cx(styles.styledCard, (props as {className?: string}).className)}>
        <InteractiveRemoveButton onClick={onRemove} onCorner={true}/>
        <FlexContainer direction={'column'} justify={'center'} align={'center'}>
            <PokemonImage src={getPokemonImage(eventPokemon.pokemon!)}
                          alt={eventPokemon.pokemon?.name || ''}
                          size={'small'}/>
            <Text size={'xs'}>{formatName(eventPokemon.pokemon?.name || '')}</Text>
            <FormInput className={styles.styledFormInput} name={getName('description')} placeholder={'Description'}/>
            {children}
            <FormCheckbox className={styles.styledFormCheckbox} name={getName('shinyAvailable')} label={'Shiny disponible'}/>
            <FormCheckbox className={styles.styledFormCheckbox} name={getName('shinyBoost')} label={'Shiny boost'}/>
        </FlexContainer>
    </Card>)
};
