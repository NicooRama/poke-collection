/** Une class names ignorando los vacios. Reemplaza lo que antes resolvia styled-components. */
export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');
