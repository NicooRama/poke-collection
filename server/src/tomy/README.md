# Tomy variant scraper

Scrapes the Tomy figure catalog from https://tomydatabase.weebly.com/ (one
section per region), crops every figure photo into its 4 quadrants (one angle
each, black borders auto-trimmed) and stores the result.

Each source image on the site is a 2x2 grid showing the figure from 4 angles.
The cropper loads the original (`*_orig.jpg`) image inside the Puppeteer page,
splits it in four and trims the surrounding black border/gutter of each cell.

## Files

- `scrapeTomy.ts` — entry point (scrape + crop + store).
- `tomyMatcher.ts` — associates each caption with an existing pokemon via the
  PokeAPI species list (single request). Returns `{pokemonNumber, pokemonName,
  formType, variantName, matched}`.
- `tomyVariant.model.ts` / `tomyVariant.interface.ts` — Mongo reference catalog
  (`tomyVariants` collection), keyed uniquely by `(region, sourceImageUrl)`.
- `tomyVariant.service.ts` — idempotent upsert.

## Modes

Controlled by `TOMY_MODE`:

- **dry** (default): crops are written to `server/tomy-output/<region>/` and a
  per-section `*.json` plus `summary.json` report are produced. No DB, no
  storage uploads. Safe to run repeatedly.
- **live**: each quadrant is uploaded via `storageService` (base64) and the
  variant is upserted into the `tomyVariants` collection. Requires the storage
  API (`STORAGE_API_URL` / `STORAGE_API_KEY`) and Mongo (`MONGO_URI`) to be up.

## Env flags

- `TOMY_MODE` — `dry` (default) or `live`.
- `TOMY_SECTIONS` — comma list of sections to run (`kanto,johto,hoenn,sinnoh,
  unova,kalos,alola`). Default: `kanto` in dry mode, all in live mode.
- `TOMY_LIMIT` — cap figures per section (quick smoke tests).

## Usage

```bash
# dry run, kanto only (default)
npm run scrape:tomy

# dry run, a couple sections
TOMY_SECTIONS=kanto,johto npm run scrape:tomy

# quick smoke test
TOMY_LIMIT=5 npm run scrape:tomy

# live run (all sections) — PowerShell:
#   $env:TOMY_MODE='live'; npm run scrape:tomy
# bash:
TOMY_MODE=live npm run scrape:tomy
```

## Notes

- Captions that are typos on the source page (e.g. "Llpras", "Genera") stay
  `matched: false` for manual review — check the `unmatched` entries in the JSON.
- The matcher records `formType` (`mega`, `alola`, ...) when the caption carries
  a form modifier; the `pokemonNumber` is the base species national dex number.
