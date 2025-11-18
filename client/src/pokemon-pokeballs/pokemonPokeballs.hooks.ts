import { useMutation, useQuery, useQueryClient } from 'react-query';
import { AxiosResponse } from 'axios';
import { PokemonPokeballs, PokemonGender, PokemonVariant } from './pokemonPokeballs.interface';
import { PokemonPokeballsService } from './pokemonPokeballs.service';
import { NotifierService } from '../shared/notifier.service';

const key = 'pokemon-pokeballs';

export const usePokemonPokeballsFor = (
  pokemonId: number | null,
  gender: PokemonGender,
  variant: PokemonVariant,
  formName: string | null,
): [PokemonPokeballs | null, boolean, boolean] => {
  const { data, isError, isLoading } = useQuery(
    [key, pokemonId, gender, variant, formName],
    async () => {
      if (!pokemonId) return null;
      const result = await PokemonPokeballsService.all({ pokemonId, gender, variant, formName });
      const docs = result?.data || result;
      return docs?.[0] || null;
    },
    { enabled: !!pokemonId },
  );

  return [data || null, isLoading, isError];
};

export const useSavePokemonPokeballs = (): [
  (doc: PokemonPokeballs) => Promise<AxiosResponse>,
  boolean,
] => {
  const queryClient = useQueryClient();
  const mutation = useMutation(
    async (doc: PokemonPokeballs) => {
      if (doc._id) {
        return PokemonPokeballsService.update(doc);
      }
      return PokemonPokeballsService.create(doc);
    },
    {
      onSuccess: async (res, doc) => {
        await queryClient.invalidateQueries({ queryKey: [key] });
        NotifierService.showSuccess(res.data.message || 'Asociación guardada');
      },
      onError: async () => {
        NotifierService.showError('No se pudo guardar la asociación');
      },
    },
  );

  return [mutation.mutateAsync, mutation.isLoading];
};

export const useRemovePokemonPokeballs = (): [
  (id: string) => Promise<AxiosResponse>,
  boolean,
] => {
  const queryClient = useQueryClient();
  const mutation = useMutation(PokemonPokeballsService.delete, {
    onSuccess: async (res, id) => {
      await queryClient.invalidateQueries({
        predicate: (query) => query.queryKey[0] === key,
      });
      NotifierService.showSuccess(res.data.message || 'Asociación eliminada');
    },
    onError: async () => {
      NotifierService.showError('No se pudo eliminar la asociación');
    },
  });

  return [mutation.mutateAsync, mutation.isLoading];
};
