export interface UserFilter {
    userId: string;
    filter: string;
    /** Nombre que le pone la persona para reconocerlo en la lista. Opcional. */
    name?: string;
}
