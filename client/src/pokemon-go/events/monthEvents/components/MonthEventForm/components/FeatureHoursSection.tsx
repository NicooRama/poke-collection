import React from 'react';
import { Pokemon } from "../../../../../../collections/collection.interface";
import { EventPokemonsForm } from "../../../../components/EventPokemonsForm/EventPokemonsForm";
import { emptyLegendaryHour } from '../../../monthEvent.utils';
import { InlineFormRadioGroup } from '../../../../../../lib/@consus/react-forms/InlineFormRadioGroup';
import { BaseEventSection } from './BaseEventSection';
import { Fragment } from 'react';

interface FeatureHoursSectionProps {
    name: string;
    pokemons: Pokemon[];
}

const featureHourBonus = [
    { value: 'exp', label: 'Experiencia x2' },
    { value: 'evolution', label: 'Experiencia al evolucionar x2' },
    { value: 'stardust', label: 'Polvo estelar x2' },
    { value: 'candy', label: 'Caramelos x2' }
];

const renderFeaturedHourBonus = (option: { value: string; label: string }) => option.label;

export const FeatureHoursSection: React.FC<FeatureHoursSectionProps> = ({
    name,
    pokemons,
}) => {
    return (
        <BaseEventSection
            title="Horas destacadas"
            name={name}
            type="featured"
            addDescription="Agregar hora destacada"
            itemGenerator={emptyLegendaryHour}
            pokemons={pokemons}
        >
            {(index) => (
                <Fragment>
                    <InlineFormRadioGroup 
                        name={`${name}.${index}.bonus.type`} 
                        label="Bonus"
                        render={renderFeaturedHourBonus}
                        options={featureHourBonus}
                    />
                    <EventPokemonsForm 
                        name={`${name}.${index}.pokemons`} 
                        pokemons={pokemons}
                    />
                </Fragment>
            )}
        </BaseEventSection>
    );
}; 