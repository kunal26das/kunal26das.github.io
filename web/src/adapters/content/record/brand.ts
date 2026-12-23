import type { BrandRecord } from '../schema/BrandRecord.ts';

// The header's brand, which the browser needs to hydrate the header, so it is kept apart from the
// profile (which never ships as JavaScript). A test checks the name matches profile.ts.
export const brand: BrandRecord = {
    name: 'Kunal Das',
    mark: 'KD',
};
