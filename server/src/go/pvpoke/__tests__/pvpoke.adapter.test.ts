import { PvpokeAdapter } from '../pvpoke.adapter';
import { RegionType } from '../../../pokemon/pokemon.interface';
import {PvpokeRegion} from "../pvpoke.interface";

describe('PvpokeAdapter', () => {
    describe('getShadowPokemon', () => {
        it('returns undefined when pokemon name includes _mega', async () => {
            const result = await PvpokeAdapter.getShadowPokemon('charizard_mega');
            expect(result).toBeUndefined();
        });
    });

    describe('getName', () => {
        it('replaces region in pokemon name with corresponding region from regionMap', () => {
            const result = PvpokeAdapter.getName('rattata_alolan');
            expect(result).toBe('rattata-alola');
        });
        it('get darmanitan name successfully', () => {
            const result = PvpokeAdapter.getName('darmanitan_galarian_standard');
            expect(result).toBe('darmanitan-galar-standard');
        });
        it('replace paldea region successfully', () => {
            const result = PvpokeAdapter.getName('wooper_paldean');
            expect(result).toBe('wooper-paldea');
        });
        it('replace hisui region successfully', () => {
            const result = PvpokeAdapter.getName('typhlosion_hisuian');
            expect(result).toBe('typhlosion-hisui');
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
