export declare const UserService: {
    initialize: (userId: string, generationNumber: number) => Promise<void>;
    isInitialized: (userId: string) => Promise<boolean>;
};
