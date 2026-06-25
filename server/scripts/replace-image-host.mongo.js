/**
 * Replaces the storage host in image URLs across the database.
 *
 *   FROM: http://localhost:9614   ->   TO: https://kaizenrecord.com
 *
 * How to run:
 *   mongosh "<MONGO_URI>" server/scripts/replace-image-host.mongo.js
 *   (the MONGO_URI is in server/.env)
 * or paste the body into the MongoDB Compass / Atlas embedded shell (mongosh).
 *
 * Collections affected:
 *   - tomyVariants.images[]
 *   - groups.pokemons[].variants[].images[]   (legacy embedded variant images)
 *
 * Safe to re-run: only documents that still contain the old host are matched,
 * and non-string array entries are left untouched.
 */

const FROM = 'http://localhost:9614';
const TO = 'https://kaizenrecord.com';

// Build a literal (regex-escaped) matcher for the host.
const hostMatcher = {$regex: FROM.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')};

// Replaces FROM->TO only when the value is a string; otherwise keeps it as is.
const replaceInString = (valueRef) => ({
    $cond: [
        {$eq: [{$type: valueRef}, 'string']},
        {$replaceAll: {input: valueRef, find: FROM, replacement: TO}},
        valueRef,
    ],
});

// --- tomyVariants.images[] ---
const tomyResult = db.tomyVariants.updateMany(
    {images: hostMatcher},
    [
        {
            $set: {
                images: {
                    $map: {
                        input: {$ifNull: ['$images', []]},
                        as: 'img',
                        in: replaceInString('$$img'),
                    },
                },
            },
        },
    ],
);
print(`tomyVariants: matched ${tomyResult.matchedCount}, modified ${tomyResult.modifiedCount}`);

// --- groups.pokemons[].variants[].images[] (legacy embedded variant images) ---
const groupsResult = db.groups.updateMany(
    {'pokemons.variants.images': hostMatcher},
    [
        {
            $set: {
                pokemons: {
                    $map: {
                        input: {$ifNull: ['$pokemons', []]},
                        as: 'p',
                        in: {
                            $mergeObjects: [
                                '$$p',
                                {
                                    variants: {
                                        $map: {
                                            input: {$ifNull: ['$$p.variants', []]},
                                            as: 'v',
                                            in: {
                                                // Only touch variants that actually carry images, so
                                                // refactored {variantId, status} records stay intact.
                                                $cond: [
                                                    {$isArray: '$$v.images'},
                                                    {
                                                        $mergeObjects: [
                                                            '$$v',
                                                            {
                                                                images: {
                                                                    $map: {
                                                                        input: '$$v.images',
                                                                        as: 'img',
                                                                        in: replaceInString('$$img'),
                                                                    },
                                                                },
                                                            },
                                                        ],
                                                    },
                                                    '$$v',
                                                ],
                                            },
                                        },
                                    },
                                },
                            ],
                        },
                    },
                },
            },
        },
    ],
);
print(`groups: matched ${groupsResult.matchedCount}, modified ${groupsResult.modifiedCount}`);
