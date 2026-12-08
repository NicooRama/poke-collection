export interface UserFilter {
    _id: string;
    userId: string;
    filter: string;
    /** Nombre opcional para reconocerlo en la lista. */
    name?: string;
    createdAt?: string;
    updatedAt?: string;
}
