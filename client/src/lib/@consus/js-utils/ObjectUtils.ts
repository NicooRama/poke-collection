export const deleteUndefinedOrNullProps = (value: object) => {
    const entries = Object.entries({...value});
    const filteredEntries = entries.filter(([key, value]) => value !== null && value !== undefined);
    return Object.fromEntries(filteredEntries);
}
