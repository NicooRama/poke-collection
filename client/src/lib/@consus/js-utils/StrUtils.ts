export function stringToBoolean(str: string) {
    if(!str) return false;
    return str.toLowerCase() === 'true';
}

export function extractBetween(text: string, word1: string, word2: string) {
    const start = text.indexOf(word1) + word1.length;
    const end = text.indexOf(word2, start);
    return text.substring(start, end);
}
