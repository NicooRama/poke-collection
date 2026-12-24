/*
 * Familias de la colección de GO, dentro de cada cadena evolutiva de PokeAPI
 * (`familyId`, o el número de pokédex si no tiene).
 *
 * Cada forma de la PRIMERA etapa de la cadena (base, regional u otra forma)
 * arranca una "línea": ella y todo lo que sale de ella por `evolvesTo`.
 *   - Vulpix → Ninetales y Vulpix de Alola → Ninetales de Alola son dos líneas.
 *   - Unown A, Unown B... una línea cada una.
 *   - Burmy planta → Wormadam planta + Mothim; Shellos mar este → Gastrodon mar este.
 * Una evolución sin pre-evolución que no es de la primera etapa se suma a la
 * línea de su misma región si la hay (Darmanitan de Galar Zen → Darumaka de
 * Galar) y si no, a la de la forma base (Raichu de Alola, que sale de Pikachu;
 * Exeggutor de Alola; Mr. Mime de Galar → Mr. Rime).
 *
 * La familia de un pokémon es la unión de las líneas en las que está: la de
 * Burmy planta es Burmy planta, Wormadam planta y Mothim; la de Mothim (que sale
 * de los tres Burmy) son los tres Burmy, los tres Wormadam y Mothim. La hembra va
 * con su macho.
 *
 * Una cadena sin `evolvesTo` (catálogo sincronizado antes de que existiera) es
 * una sola familia, como antes.
 */

export interface GoFamilyMember {
    key: string;
    dexNr: number;
    kind: string;
    familyId?: number;
    evolvesTo?: string[];
    /** `original`, `alola`, `galar`... */
    region?: string;
}

export interface GoFamilies {
    /** Clave → id de su familia. */
    familyOf: Map<string, string>;
    /** Id de familia → sus claves (en el orden del catálogo recibido). */
    members: Map<string, string[]>;
    /** Las claves que arrancan una línea en la cadena de esta clave (Vulpix y Vulpix de Alola), en el orden del catálogo. */
    lineRootsOf: (key: string) => string[];
}

const chainOf = (pokemon: GoFamilyMember) => pokemon.familyId ? `f${pokemon.familyId}` : `d${pokemon.dexNr}`;

export const buildGoFamilies = (pokemons: GoFamilyMember[]): GoFamilies => {
    const byKey = new Map(pokemons.map(pokemon => [pokemon.key, pokemon]));
    /* La hembra va con su macho. */
    const nodeOf = (pokemon: GoFamilyMember) => {
        const male = pokemon.kind === 'female' ? pokemon.key.replace(/_FEMALE$/, '') : null;
        return male && byKey.has(male) ? male : pokemon.key;
    };

    const chains = new Map<string, GoFamilyMember[]>();
    for (const pokemon of pokemons) {
        const chain = chainOf(pokemon);
        if (!chains.has(chain)) chains.set(chain, []);
        chains.get(chain)!.push(pokemon);
    }

    const familyOf = new Map<string, string>();
    const members = new Map<string, string[]>();
    const lineRootsByChain = new Map<string, string[]>();

    for (const [chain, chainPokemons] of chains) {
        const nodes = chainPokemons.filter(pokemon => nodeOf(pokemon) === pokemon.key);
        const membersOfNodes = (nodeKeys: Set<string>) => chainPokemons.filter(pokemon => nodeKeys.has(nodeOf(pokemon))).map(pokemon => pokemon.key);

        if (!chainPokemons.some(pokemon => pokemon.evolvesTo !== undefined)) {
            members.set(chain, chainPokemons.map(pokemon => pokemon.key));
            chainPokemons.forEach(pokemon => familyOf.set(pokemon.key, chain));
            lineRootsByChain.set(chain, []);
            continue;
        }

        const children = new Map<string, string[]>();
        const hasPreEvolution = new Set<string>();
        const evolvedDex = new Set<number>();
        for (const pokemon of nodes) {
            for (const target of pokemon.evolvesTo || []) {
                const evolved = byKey.get(target);
                if (!evolved || chainOf(evolved) !== chain || nodeOf(evolved) === pokemon.key) continue;
                children.set(pokemon.key, [...(children.get(pokemon.key) || []), nodeOf(evolved)]);
                hasPreEvolution.add(nodeOf(evolved));
                evolvedDex.add(evolved.dexNr);
            }
        }
        const descendants = (root: string) => {
            const seen = new Set<string>([root]);
            const pending = [root];
            while (pending.length) {
                for (const child of children.get(pending.pop()!) || []) {
                    if (!seen.has(child)) {
                        seen.add(child);
                        pending.push(child);
                    }
                }
            }
            return seen;
        };

        const roots = nodes.filter(pokemon => !hasPreEvolution.has(pokemon.key));
        const lineRoots = roots.filter(pokemon => !evolvedDex.has(pokemon.dexNr));
        const orphans = roots.filter(pokemon => evolvedDex.has(pokemon.dexNr));
        lineRootsByChain.set(chain, lineRoots.map(pokemon => pokemon.key));

        /* Nodo → líneas (por su raíz) en las que está. */
        const linesOf = new Map<string, Set<string>>();
        const addToLine = (node: string, line: string) => {
            if (!linesOf.has(node)) linesOf.set(node, new Set());
            linesOf.get(node)!.add(line);
        };
        for (const root of lineRoots) descendants(root.key).forEach(node => addToLine(node, root.key));
        const baseLines = lineRoots.filter(root => root.kind === 'base').map(root => root.key);
        const hostLines = baseLines.length ? baseLines : lineRoots.map(root => root.key);
        for (const orphan of orphans) {
            const sameRegion = orphan.region && orphan.region !== 'original'
                ? lineRoots.filter(root => root.region === orphan.region).map(root => root.key)
                : [];
            const hosts = sameRegion.length ? sameRegion : hostLines.length ? hostLines : [orphan.key];
            descendants(orphan.key).forEach(node => hosts.forEach(line => addToLine(node, line)));
        }

        const lineNodes = new Map<string, Set<string>>();
        for (const [node, lines] of linesOf) {
            for (const line of lines) {
                if (!lineNodes.has(line)) lineNodes.set(line, new Set());
                lineNodes.get(line)!.add(node);
            }
        }
        for (const pokemon of chainPokemons) {
            const lines = [...(linesOf.get(nodeOf(pokemon)) || [nodeOf(pokemon)])].sort();
            const family = `${chain}:${lines.join('+')}`;
            familyOf.set(pokemon.key, family);
            if (!members.has(family)) {
                const nodeKeys = new Set(lines.flatMap(line => [...(lineNodes.get(line) || [line])]));
                members.set(family, membersOfNodes(nodeKeys));
            }
        }
    }

    return {
        familyOf,
        members,
        lineRootsOf: key => {
            const pokemon = byKey.get(key);
            return pokemon ? lineRootsByChain.get(chainOf(pokemon)) || [] : [];
        },
    };
};
