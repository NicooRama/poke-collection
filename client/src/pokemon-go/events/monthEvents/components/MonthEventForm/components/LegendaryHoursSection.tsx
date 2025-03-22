import React from 'react';
import { Pokemon } from "../../../../../../collections/collection.interface";
import { EventPokemonsForm } from "../../../../components/EventPokemonsForm/EventPokemonsForm";
import { emptyLegendaryHour } from '../../../monthEvent.utils';
import { BaseEventSection } from './BaseEventSection';

interface LegendaryHoursSectionProps {
    name: string;
    pokemons: Pokemon[];
}

export const LegendaryHoursSection: React.FC<LegendaryHoursSectionProps> = ({
    name,
    pokemons,
}) => {
    return (
        <BaseEventSection
            title="Horas legendarias"
            name={name}
            type="legendary"
            addDescription="Agregar hora legendaria"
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