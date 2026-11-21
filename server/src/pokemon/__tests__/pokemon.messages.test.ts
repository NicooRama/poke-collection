import {pokemonMessages} from "../pokemon.messages";

describe('pokemonMessages', () => {
   it('should has all messages', () => {
      expect(pokemonMessages).toEqual({
            SAVE_SUCCESSFULLY: 'Pokémon creado exitosamente',
            UPDATED_SUCCESSFULLY: 'Pokémon modificado exitosamente',
            REMOVED_SUCCESSFULLY: 'Pokémon eliminado exitosamente',
            NOT_FOUND: 'Pokémon no encontrado'
      })
   });
});
