/// <reference types="mongoose" />
export declare const GroupService: {
    all: () => Promise<import("mongoose").LeanDocument<import("./group.interface").Group & import("mongoose").Document<any, any, any>>[]>;
    findUntilGeneration: (generationNumber: number) => Promise<import("mongoose").LeanDocument<import("./group.interface").Group & import("mongoose").Document<any, any, any>>[]>;
};
