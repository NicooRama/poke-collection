export const numberToRoman = (num: number): string => {
    if (typeof num !== 'number') {
        throw new Error('numberToRoman only accepts numbers');
    }
    if (num < 1) {
        throw new Error('numberToRoman only accepts numbers greater than 0');
    }
    if (num > 3999) {
        throw new Error('numberToRoman only accepts numbers less than 4000');
    }
    const romanNumerals: { [key: number]: string } = {
        1: 'I',
        4: 'IV',
        5: 'V',
        9: 'IX',
        10: 'X',
        40: 'XL',
        50: 'L',
        90: 'XC',
        100: 'C',
        400: 'CD',
        500: 'D',
        900: 'CM',
        1000: 'M'
    };
    const romanNumeralKeys = Object.keys(romanNumerals).map(Number).reverse();
    let romanNumeral = '';
    romanNumeralKeys.forEach(key => {
        while (num >= key) {
            romanNumeral += romanNumerals[key];
            num -= key;
        }
    });
    return romanNumeral;
}
