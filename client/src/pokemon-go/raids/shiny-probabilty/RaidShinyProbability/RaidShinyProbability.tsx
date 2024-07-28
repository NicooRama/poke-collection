import React from 'react';


import styled from 'styled-components';

const Container = styled.div`
`

export interface RaidShinyProbabilityProps {
    "data-testid"?: string;
}

export const RaidShinyProbability = ({...props}:RaidShinyProbabilityProps) => {
    return (<Container data-testid={"raid-shiny-probability"}
        
        {...props}>

    </Container>)
};
