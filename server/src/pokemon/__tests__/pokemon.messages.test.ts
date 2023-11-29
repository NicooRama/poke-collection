import {pokemonMessages} from "../pokemon.messages";

describe('pokemonMessages', () => {
   it('should has all messages', () => {
       //TODO add messages
      expect(pokemonMessages).not.toEqual({
            SAVE_SUCCESSFULLY: '',
            UPDATED_SUCCESSFULLY: '',
            REMOVED_SUCCESSFULLY: '',
            NOT_FOUND: '',
      })
   });
});
