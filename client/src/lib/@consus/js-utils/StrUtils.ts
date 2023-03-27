export function stringToBoolean(str: string) {
    if(!str) return false;
    return str.toLowerCase() === 'true';
}
