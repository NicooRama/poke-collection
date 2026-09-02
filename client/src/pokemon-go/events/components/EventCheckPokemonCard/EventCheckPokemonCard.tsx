import React, {useCallback, useEffect, useState} from 'react';

import {Pokemon} from "../../../../collections/collection.interface";
import {PokemonCard} from "../../../../pokes/components/PokemonCard/PokemonCard";
import {Text, useDebounce} from "@consus/react-ui";
import {StockControls} from "../../eventChecklists/components/StockControls/StockControls";
import {EventPokemon} from "../../eventChecklists/eventChecklist.interface";
import {UserEventPokemon} from "../../eventChecklists/userEventChecklist.interface";
import {Status} from "../../../../groups/group.interface";

import styles from './EventCheckPokemonCard.module.css';
import {cx} from '../../../../shared/styles/cx';

export interface EventCheckPokemonCardProps {
    pokemon: Pokemon;
    eventPokemon: EventPokemon;
    userPokemon: UserEventPokemon;
    onUpdateUserPoke: (userPoke: UserEventPokemon) => Promise<void>;
    loading: boolean;
    "data-testid"?: string;
}

export const EventCheckPokemonCard = ({
                                          pokemon,
                                          userPokemon,
                                          eventPokemon,
                                          onUpdateUserPoke,
                                          loading,
                                          ...props
                                      }: EventCheckPokemonCardProps) => {
    const [quantity, setQuantity] = useState(userPokemon?.quantity ? userPokemon?.quantity : 0);
    const [debounceQuantity, setDebounceQuantity] = useDebounce<number>(quantity, 300);
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        if (!userPokemon) {
            return;
        }
        setQuantity(userPokemon.quantity);
        setDebounceQuantity(userPokemon.quantity);
    }, [userPokemon]);

    useEffect(() => {
        if (quantity !== userPokemon?.quantity) {
            setUpdating(true);
            onUpdateUserPoke({...userPokemon, quantity: debounceQuantity}).finally(() => {
                setUpdating(false);
            });
        }
    }, [debounceQuantity]);

    const handleStatusChange = useCallback(() => {
        const currentStatus = userPokemon?.status;
        let updatedStatus: Status = 'pending';
        if (!currentStatus || currentStatus === 'pending') updatedStatus = 'owned';
        if (currentStatus === 'owned') updatedStatus = 'shipped';
        if (currentStatus === 'shipped') updatedStatus = 'pending';

        setUpdating(true);
        onUpdateUserPoke({...userPokemon, status: updatedStatus}).finally(() => {
            setUpdating(false);
        });
    }, [userPokemon])

    const addQuantity = () => {
        setQuantity(quantity + 1);
    }

    const subtractQuantity = () => {
        setQuantity(quantity - 1);
    }

    return (<div data-testid={"event-check-pokemon-card"}
                       {...props} className={cx(styles.container, (props as {className?: string}).className)}>
        {pokemon ? <PokemonCard className={styles.styledPokemonCard} pokemon={{...pokemon, status: userPokemon?.status || 'pending'}}
                                      onClick={handleStatusChange} size={'small'}/> : <div>{eventPokemon.id}</div>}
        {eventPokemon.description && <Text className={styles.description} size={'xs'}>{eventPokemon.description}</Text>}
        <StockControls className={styles.styledStockControls} quantity={quantity}
                             onSubtractQuantity={subtractQuantity}
                             onAddQuantity={addQuantity}
                             showControls={true}
                             showQuantity={true}
                             canUpdate={true}
                             loading={updating || loading}
        />
    </div>)
};
