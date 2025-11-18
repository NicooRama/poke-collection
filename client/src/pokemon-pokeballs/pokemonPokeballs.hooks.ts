import { useMutation, useQuery, useQueryClient } from 'react-query';
import { AxiosResponse } from 'axios';
import { deleteUndefinedProps, objectToQueryParam, ObjectUtils } from '@consus/js-utils';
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
  const filters: any = deleteUndefinedProps({
    pokemonId: pokemonId || undefined,
    gender: gender || undefined,
    variant: variant || undefined,
    formName: formName || undefined,
  });

  const params: any = deleteUndefinedProps({
    filters: !ObjectUtils.isEmpty(filters) ? objectToQueryParam(filters) : undefined,
  });

  const { data, isError, isLoading } = useQuery(
    [key, pokemonId, gender, variant, formName],
    async () => {
      if (!pokemonId) return null;
      const result = await PokemonPokeballsService.all(params);
      const docs = result?.data || result;
      return docs?.[0] || null;
    },
    { enabled: !!pokemonId },
  );

  return [data || null, isLoading, isError];
};

export const usePokemonBalls = (): [PokemonPokeballs[], boolean, boolean] => {
  const { data, isError, isLoading } = useQuery(
    [key],
    PokemonPokeballsService.all,
  );

  return [data || [], isLoading, isError];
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
