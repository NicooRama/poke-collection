import { PvpokeAdapter } from '../pvpoke.adapter';
import { RegionType } from '../../../../pokemon/pokemon.interface';
import {PvpokeRegion} from "../pvpoke.interface";

describe('PvpokeAdapter', () => {
    describe('getShadowPokemon', () => {
        it('returns undefined when pokemon name includes _mega', async () => {
            const result = PvpokeAdapter.getShadowPokemonName('charizard_mega');
            expect(result).toBeUndefined();
        });
    });

    describe('fromName', () => {
        it('replaces region in pokemon name with corresponding region from regionMap', () => {
            const result = PvpokeAdapter.fromName('rattata_alolan');
            expect(result).toBe('rattata-alola');
        });
        it('get darmanitan name successfully', () => {
            const result = PvpokeAdapter.fromName('darmanitan_galarian_standard');
            expect(result).toBe('darmanitan-galar-standard');
        });
        it('replace paldea region successfully', () => {
            const result = PvpokeAdapter.fromName('wooper_paldean');
            expect(result).toBe('wooper-paldea');
        });
        it('replace hisui region successfully', () => {
            const result = PvpokeAdapter.fromName('typhlosion_hisuian');
            expect(result).toBe('typhlosion-hisui');
        });
    });

    describe('toName', () => {
        it('replaces region in pokemon name with corresponding region from regionMap', () => {
            const result = PvpokeAdapter.toName('rattata-alola', false);
            expect(result).toBe('rattata_alolan');
        });
        it('get darmanitan name successfully', () => {
            const result = PvpokeAdapter.toName('darmanitan-galar-standard', false);
            expect(result).toBe('darmanitan_galarian_standard');
        });
        it('replace paldea region successfully', () => {
            const result = PvpokeAdapter.toName('wooper-paldea', false);
            expect(result).toBe('wooper_paldean');
        });
        it('replace hisui region successfully', () => {
            const result = PvpokeAdapter.toName('typhlosion-hisui', false);
            expect(result).toBe('typhlosion_hisuian');
        });

        it('build shadow name successfully', () => {
            const result = PvpokeAdapter.toName('bulbasaur', true);
            expect(result).toBe('bulbasaur_shadow');
        });
    });

    describe('getRegion', () => {
        it('returns corresponding region from regionMap', () => {
            const result = PvpokeAdapter.getRegion(PvpokeRegion.alola);
            expect(result).toBe(RegionType.alola);
        });

        it('returns undefined when region is not in regionMap', () => {
            const result = PvpokeAdapter.getRegion('unknown');
            expect(result).toBeUndefined();
        });
    });
});
