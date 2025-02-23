import React, {useCallback, useEffect, useState} from 'react';


import styled from 'styled-components';
import {Pokemon} from "../../../../collections/collection.interface";
import {PokemonCard} from "../../../../pokes/components/PokemonCard/PokemonCard";
import {Text, useDebounce} from "@consus/react-ui";
import {StockControls} from "../../eventChecklists/components/StockControls/StockControls";
import {EventPokemon} from "../../eventChecklists/eventChecklist.interface";
import {UserEventPokemon} from "../../eventChecklists/userEventChecklist.interface";
import {Status} from "../../../../groups/group.interface";

const Container = styled.div`
    position: relative;
    display: flex;
    flex-direction: column;
    border: 1px solid ${({theme}: any) => theme.colors.gray.dark};
    border-radius: ${({theme}: any) => theme.borderRadius + 1}px;
`

const StyledPokemonCard = styled(PokemonCard)`
    padding: ${({theme}: any) => theme.spacing.lg}px;
    border-radius: ${({theme}: any) => theme.borderRadius}px;
`

const Description = styled(Text)`
    position: absolute;
    bottom: 35px;
    left: 50%;
    transform: translateX(-50%);
    border: 1px solid ${({theme}: any) => theme.colors.gray.dark};
    border-radius: ${({theme}: any) => theme.borderRadius}px;
    background-color: ${({theme}: any) => theme.colors.gray.light};
    padding: 2px 6px;
`

const StyledStockControls = styled(StockControls)`
    position: absolute;
    bottom: 8px;
    display: flex;
    align-self: center;
`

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
    const [debounceQuantity, setDebounceQuantity] = useDebounce<string>(quantity, 300);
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

    return (<Container data-testid={"event-check-pokemon-card"}
                       {...props}>
        {pokemon ? <StyledPokemonCard pokemon={{...pokemon, status: userPokemon?.status || 'pending'}}
                                      onClick={handleStatusChange} size={'small'}/> : <div>{eventPokemon.id}</div>}
        {eventPokemon.description && <Description size={'xs'}>{eventPokemon.description}</Description>}
        <StyledStockControls quantity={quantity}
                             onSubtractQuantity={subtractQuantity}
                             onAddQuantity={addQuantity}
                             showControls={true}
                             showQuantity={true}
                             canUpdate={true}
                             loading={updating || loading}
        />
    </Container>)
};
