import Modal from 'react-modal';
import styled from "styled-components";
import {mobileMediaQuery, ModalHeader, Text, ToggleButton} from "@consus/react-ui";
import {faInfoCircle} from "@fortawesome/free-solid-svg-icons";
import {faWpforms} from "@fortawesome/free-brands-svg-icons";
import {modalStyles} from "./modal.layout";
import {PokemonForm} from "./PokemonForm";
import {PokemonDetails} from "./PokemonDetails";
import {FigureFlags, hasFlags} from "./FigureFlags";
import {displayPokemon} from "../pokemon.utils";
import {PokemonFigure, Status, Variant} from "../../groups/group.interface";
import {Provider} from "../../providers/provider.interface";
import {StatusTagList} from "../../core/components/StatusFilter/StatusTagList";

const Wrapper = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.md}px;
  width: 720px;

  ${mobileMediaQuery} {
    width: inherit;
  }
`

const Body = styled.div`
  display: grid;
  grid-template-columns: 200px 1fr;
  grid-gap: ${({theme}: any) => theme.spacing.lg}px;
  align-items: start;

  ${mobileMediaQuery} {
    grid-template-columns: 1fr;
  }
`

const Left = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({theme}: any) => theme.spacing.sm}px;
  padding: ${({theme}: any) => theme.spacing.md}px;
  border: 1px solid ${({theme}: any) => theme.colors.border};
  border-radius: ${({theme}: any) => theme.borderRadius}px;
  background-color: ${({theme}: any) => theme.colors.gray.lightest};
  position: sticky;
  top: 0;
`

const Image = styled.img`
  width: 150px;
  height: auto;
`

const FlagsRow = styled.div`
  display: flex;
  gap: ${({theme}: any) => theme.spacing.sm}px;
  min-height: 16px;
`

const StatusControl = styled.div`
  width: 100%;
`

const Right = styled.div`
  min-width: 0;
`

const StyledToggleButton = styled(ToggleButton)`
  &.with-children {
    width: fill-available;
    text-align: center;
    justify-content: center;
  }
`

interface Props {
    pokemon?: PokemonFigure;
    isOpen: boolean;
    onClose: () => void;
    onFormSubmit: (values: any) => Promise<void>;
    onStatusChange: (pokemon: PokemonFigure, status: Status) => void;
    onVariantStatusChange: (pokemon: PokemonFigure, variant: Variant, status: Status) => void;
    isFormView: boolean;
    onChangeFormView: () => void;
    providers: Provider[];
}

export const PokemonFigureModal = ({
                                       pokemon,
                                       providers,
                                       isOpen,
                                       onClose,
                                       onFormSubmit,
                                       onStatusChange,
                                       onVariantStatusChange,
                                       isFormView,
                                       onChangeFormView,
                                   }: Props) => {
    return (<Modal
        isOpen={isOpen}
        onRequestClose={onClose}
        style={modalStyles}
    >
        {
            pokemon && (
                <Wrapper>
                    <ModalHeader onClose={onClose}>
                        <Text size={'md'} weight={'semiBold'}>{displayPokemon(pokemon)}</Text>
                    </ModalHeader>
                    <Body>
                        <Left>
                            <Image src={pokemon.image} alt={pokemon.name}/>
                            {
                                hasFlags(pokemon) &&
                                <FlagsRow>
                                    <FigureFlags pokemon={pokemon} size={16}/>
                                </FlagsRow>
                            }
                            <StatusControl>
                                <StatusTagList selected={pokemon.status}
                                               size={'xs'}
                                               onChange={(status: Status) => onStatusChange(pokemon, status)}/>
                            </StatusControl>
                            <StyledToggleButton enabled={isFormView}
                                                enabledIcon={faInfoCircle}
                                                disabledIcon={faWpforms}
                                //@ts-ignore
                                                variant={'secondary'}
                                                onClick={onChangeFormView}>
                                {isFormView ? 'Ver detalle' : 'Editar'}
                            </StyledToggleButton>
                        </Left>
                        <Right>
                            {
                                isFormView
                                    ? <PokemonForm pokemon={pokemon} providers={providers} onSubmit={onFormSubmit}/>
                                    : <PokemonDetails pokemon={pokemon}
                                                      providers={providers}
                                                      onVariantStatusChange={(variant, status) => onVariantStatusChange(pokemon, variant, status)}/>
                            }
                        </Right>
                    </Body>
                </Wrapper>
            )
        }
    </Modal>)
};
