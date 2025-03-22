import React from 'react';
import { Pokemon } from "../../../../../../collections/collection.interface";
import { EventPokemonsForm } from "../../../../components/EventPokemonsForm/EventPokemonsForm";
import { emptyLegendaryHour } from '../../../monthEvent.utils';
import { BaseEventSection } from './BaseEventSection';

interface DynamaxHoursSectionProps {
    name: string;
    pokemons: Pokemon[];
}

export const DynamaxHoursSection: React.FC<DynamaxHoursSectionProps> = ({
    name,
    pokemons,
}) => {
    return (
        <BaseEventSection
            title="Horas dynamax"
            name={name}
            type="dynamax"
            addDescription="Agregar hora dynamax"
            itemGenerator={emptyLegendaryHour}
            pokemons={pokemons}
        >
            {(index) => (
                <EventPokemonsForm 
                    name={`${name}.${index}.pokemons`} 
                    pokemons={pokemons}
                />
            )}
        </BaseEventSection>
    );
}; 