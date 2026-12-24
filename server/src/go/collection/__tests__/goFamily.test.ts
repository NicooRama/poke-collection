import {buildGoFamilies, GoFamilyMember} from '../goFamily';

const pokemon = (key: string, dexNr: number, familyId: number, kind = 'base', evolvesTo: string[] | null = []): GoFamilyMember =>
    ({key, dexNr, familyId, kind, evolvesTo: evolvesTo ?? undefined});

/** La familia de una clave, ordenada. */
const groups = (pokemons: GoFamilyMember[]) => {
    const {familyOf, members} = buildGoFamilies(pokemons);
    return (key: string) => [...members.get(familyOf.get(key)!)!].sort();
};

describe('buildGoFamilies', () => {
    it('una línea regional completa es otra familia', () => {
        const family = groups([
            pokemon('VULPIX', 37, 15, 'base', ['NINETALES']),
            pokemon('VULPIX_ALOLA', 37, 15, 'regional', ['NINETALES_ALOLA']),
            pokemon('NINETALES', 38, 15),
            pokemon('NINETALES_ALOLA', 38, 15, 'regional'),
        ]);
        expect(family('VULPIX')).toEqual(['NINETALES', 'VULPIX']);
        expect(family('NINETALES_ALOLA')).toEqual(['NINETALES_ALOLA', 'VULPIX_ALOLA']);
    });

    it('una evolución regional de algo que no lo es queda en la familia principal', () => {
        const family = groups([
            pokemon('PICHU', 172, 10, 'base', ['PIKACHU']),
            pokemon('PIKACHU', 25, 10, 'base', ['RAICHU']),
            pokemon('PIKACHU_FEMALE', 25, 10, 'female'),
            pokemon('RAICHU', 26, 10),
            pokemon('RAICHU_ALOLA', 26, 10, 'regional'),
        ]);
        expect(family('RAICHU_ALOLA')).toEqual(['PICHU', 'PIKACHU', 'PIKACHU_FEMALE', 'RAICHU', 'RAICHU_ALOLA']);
        expect(family('PIKACHU_FEMALE')).toEqual(family('PICHU'));
    });

    it('la línea regional incluye evoluciones que no son regionales (Perrserker)', () => {
        const family = groups([
            pokemon('MEOWTH', 52, 22, 'base', ['PERSIAN']),
            pokemon('MEOWTH_GALARIAN', 52, 22, 'regional', ['PERRSERKER']),
            pokemon('PERSIAN', 53, 22),
            pokemon('PERRSERKER', 863, 22),
        ]);
        expect(family('PERRSERKER')).toEqual(['MEOWTH_GALARIAN', 'PERRSERKER']);
        expect(family('MEOWTH')).toEqual(['MEOWTH', 'PERSIAN']);
    });

    it('las formas no regionales de la primera etapa también van aparte', () => {
        const unown = groups([pokemon('UNOWN_A', 201, 99, 'form'), pokemon('UNOWN_B', 201, 99, 'form')]);
        expect(unown('UNOWN_A')).toEqual(['UNOWN_A']);

        const shellos = groups([
            pokemon('SHELLOS_EAST_SEA', 422, 218, 'form', ['GASTRODON_EAST_SEA']),
            pokemon('SHELLOS_WEST_SEA', 422, 218, 'form', ['GASTRODON_WEST_SEA']),
            pokemon('GASTRODON_EAST_SEA', 423, 218, 'form'),
            pokemon('GASTRODON_WEST_SEA', 423, 218, 'form'),
        ]);
        expect(shellos('GASTRODON_EAST_SEA')).toEqual(['GASTRODON_EAST_SEA', 'SHELLOS_EAST_SEA']);
    });

    it('una evolución compartida (Mothim) ve a todas sus pre-evoluciones', () => {
        const family = groups([
            pokemon('BURMY_PLANT', 412, 213, 'form', ['WORMADAM_PLANT', 'MOTHIM']),
            pokemon('BURMY_SANDY', 412, 213, 'form', ['WORMADAM_SANDY', 'MOTHIM']),
            pokemon('WORMADAM_PLANT', 413, 213, 'form'),
            pokemon('WORMADAM_SANDY', 413, 213, 'form'),
            pokemon('MOTHIM', 414, 213),
        ]);
        expect(family('BURMY_PLANT')).toEqual(['BURMY_PLANT', 'MOTHIM', 'WORMADAM_PLANT']);
        expect(family('MOTHIM')).toEqual(['BURMY_PLANT', 'BURMY_SANDY', 'MOTHIM', 'WORMADAM_PLANT', 'WORMADAM_SANDY']);
    });

    it('una evolución regional suelta va con la línea de su región si existe', () => {
        const family = groups([
            pokemon('DARUMAKA', 554, 280, 'base', ['DARMANITAN_STANDARD']),
            {...pokemon('DARUMAKA_GALARIAN', 554, 280, 'regional', ['DARMANITAN_GALARIAN_STANDARD']), region: 'galar'},
            pokemon('DARMANITAN_STANDARD', 555, 280, 'form'),
            {...pokemon('DARMANITAN_GALARIAN_STANDARD', 555, 280, 'regional'), region: 'galar'},
            {...pokemon('DARMANITAN_GALARIAN_ZEN', 555, 280, 'regional'), region: 'galar'},
        ]);
        expect(family('DARMANITAN_GALARIAN_ZEN')).toEqual(['DARMANITAN_GALARIAN_STANDARD', 'DARMANITAN_GALARIAN_ZEN', 'DARUMAKA_GALARIAN']);
        expect(family('DARUMAKA')).toEqual(['DARMANITAN_STANDARD', 'DARUMAKA']);
    });

    it('una cadena sin evoluciones sincronizadas es una sola familia', () => {
        expect(groups([
            pokemon('VULPIX', 37, 15, 'base', null),
            pokemon('VULPIX_ALOLA', 37, 15, 'regional', null),
        ])('VULPIX')).toEqual(['VULPIX', 'VULPIX_ALOLA']);
    });

    it('lineRootsOf da las primeras etapas de la cadena', () => {
        const {lineRootsOf} = buildGoFamilies([
            pokemon('VULPIX', 37, 15, 'base', ['NINETALES']),
            pokemon('VULPIX_ALOLA', 37, 15, 'regional', ['NINETALES_ALOLA']),
            pokemon('NINETALES', 38, 15),
            pokemon('NINETALES_ALOLA', 38, 15, 'regional'),
        ]);
        expect(lineRootsOf('NINETALES')).toEqual(['VULPIX', 'VULPIX_ALOLA']);
    });
});
