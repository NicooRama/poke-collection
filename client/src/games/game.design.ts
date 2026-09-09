/**
 * Lo que queda del diseño "Pokédex por juego" después de la migración a v5.
 *
 * ─── Qué se fue ──────────────────────────────────────────────────────────────
 * Había acá una paleta de veintipico de colores en hex —neutros cálidos, naranjas
 * y verdes— copiados del artboard. Servían para que la pantalla se pareciera al
 * diseño, pero tenían dos problemas: eran una segunda fuente de verdad al lado
 * del theme, y estaban FIJOS EN CLARO. Con el tema oscuro la pantalla quedaba
 * texto gris sobre tarjetas blancas dentro de una app negra.
 *
 * Ahora los colores salen de los tokens `--consus-*`, que ya se dan vuelta solos.
 * Lo que sobrevive es lo que no es color: las dos constantes de comportamiento.
 */

/** El diseño corta en 4 encuentros y el resto va detrás del "Ver N más". */
export const VISIBLE_ENCOUNTERS = 4;

/**
 * Qué clase de condición es, para pintarla.
 *
 * Devuelve un nombre y no un color: el color lo pone el CSS con los tokens, que
 * es lo que permite que se dé vuelta en tema oscuro.
 */
export const conditionKind = (label: string): 'day' | 'night' | 'other' => {
    if (label === 'De noche') return 'night';
    if (label === 'De día' || label === 'De mañana') return 'day';
    return 'other';
};
