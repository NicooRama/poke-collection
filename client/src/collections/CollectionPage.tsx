import {useCollections, useRemoveCollection, useSelectedCollection} from "./collection.hooks";
import {Collection} from "./collection.interface";
import {Card, Container, NewEntityCard, Text} from '@consus/react-ui';
import {Link, useParams} from "react-router-dom";
import {history} from "../shared/history";
import styled from "styled-components";

const CollectionCardsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 300px));
  grid-template-rows: repeat(auto-fit, 150px);
  gap: ${({theme}: any) => theme.spacing.sm}px;
  justify-content: center;

  & > div {
    height: auto;
    display: flex;
    gap: ${({theme}: any) => theme.spacing.xxs}px;
    flex-direction: column;
    place-items: center;
    place-content: center;
  }
`

const StyledLink = styled(Link)`
    height: 100%;
    width: 100%;
    text-decoration: none;

    & > div {
        width: fill-available;
        height: fill-available;
        transition-duration: 0.3s;
        
        display: flex;
        flex-direction: column;
        place-items: center;
        justify-content: center;
        
        &:hover {
            cursor: pointer;
            background-color: ${({theme}: any) => theme.colors.primary.light};
        }
    }
`

export const CollectionPage = () => {
    const params = useParams<{ id: string }>();
    const [collections, loading] = useCollections();
    const [selectedCollection, loadingCollection] = useSelectedCollection(params.id);
    const [removeCollection] = useRemoveCollection();

    const handleRemoveCollection = async (collection: Collection) => {
        await removeCollection(collection._id as string);
        history.push(`/colecciones`)
    }

    return (<Container>
        <CollectionCardsContainer>
            {
                collections.map((collection) => (
                    <StyledLink to={`/colecciones/${collection._id}`}>
                        <Card key={collection.name}>
                            <Text size={'sm'} weight={'semiBold'}>{collection.name}</Text>
                            <Text size={'xs'}>{collection.description}</Text>
                            <Text size={'xs'}>{collection.generation}° Generación</Text>
                        </Card>
                    </StyledLink>
                    ))
            }
            <NewEntityCard description={'Nueva colección'} onClick={() => history.push('/colecciones/nueva')} />
        </CollectionCardsContainer>
    </Container>)
};
