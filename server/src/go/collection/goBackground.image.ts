import {PNG} from 'pngjs';

/**
 * Qué fracción de abajo de la imagen de un fondo es la franja negra lisa que
 * traen las de Bulbapedia (el "piso" del fondo en el juego). Varía por
 * imagen: 13% en Ultra Wormhole, 22% en Dark Skies. La UI la recorta.
 *
 * Una fila es franja si es oscura y pareja; se sube desde abajo mientras lo
 * sea. Devuelve 0 si no hay franja o la imagen no se puede leer.
 */
export const detectBottomBand = (buffer: Buffer): number => {
    let png: PNG;
    try {
        png = PNG.sync.read(buffer);
    } catch {
        return 0;
    }
    const {width, height, data} = png;
    /* Luminancia media y desvío de una fila. Transparente cuenta como negro. */
    const rowStats = (y: number) => {
        let sum = 0, sumSquares = 0;
        for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            const luminance = data[i + 3] < 16 ? 0 : 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            sum += luminance;
            sumSquares += luminance * luminance;
        }
        const mean = sum / width;
        return {mean, deviation: Math.sqrt(Math.max(0, sumSquares / width - mean * mean))};
    };

    /*
     * La franja es un color liso: el desvío dentro de cada fila es ~0. La
     * imagen de verdad nunca baja de ~1 aunque sea oscura (los degradés de
     * Team Valor, el espacio de Ultra Wormhole), así que eso es lo que separa
     * una cosa de la otra, no el brillo. Algunas traen además una línea de 1px
     * de otro tono al pie (Las Vegas): por eso no se compara contra la última.
     */
    let rows = 0;
    while (rows < height) {
        const {mean, deviation} = rowStats(height - 1 - rows);
        if (deviation >= 1 || mean > 60) break;
        rows++;
    }

    const ratio = rows / height;
    /* Menos de 2% no se nota; más de 45% ya no es una franja sino la imagen. */
    return ratio < 0.02 || ratio > 0.45 ? 0 : Math.round(ratio * 1000) / 1000;
};
