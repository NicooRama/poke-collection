export class BiMap {
    keyToValue = {};
    valueToKey = {};

    constructor(initialValues: string[][] = []) {
        initialValues.forEach(([key, value]) => {
            this.set(key, value);
        });
    }

    set(key: string, value: string) {
        // Si la clave ya existe, elimina la asociación anterior
        if (this.keyToValue.hasOwnProperty(key)) {
            const oldValue = this.keyToValue[key];
            delete this.valueToKey[oldValue];
        }

        // Si el valor ya existe, elimina la asociación anterior
        if (this.valueToKey.hasOwnProperty(value)) {
            const oldKey = this.valueToKey[value];
            delete this.keyToValue[oldKey];
        }

        // Crea la nueva asociación
        this.keyToValue[key] = value;
        this.valueToKey[value] = key;
    }

    getByKey(key: string) {
        return this.keyToValue[key];
    }

    get(key: string) {
        return this.getByKey(key);
    }

    getByValue(value: string) {
        return this.valueToKey[value];
    }

    deleteByKey(key: string) {
        const value = this.keyToValue[key];
        if (value !== undefined) {
            delete this.keyToValue[key];
            delete this.valueToKey[value];
        }
    }

    deleteByValue(value: string) {
        const key = this.valueToKey[value];
        if (key !== undefined) {
            delete this.valueToKey[value];
            delete this.keyToValue[key];
        }
    }

    hasKey(key: string) {
        return this.keyToValue.hasOwnProperty(key);
    }

    hasValue(value: string) {
        return this.valueToKey.hasOwnProperty(value);
    }

    entries(): [string, string][] {
        return Object.entries(this.keyToValue);
    }
}
