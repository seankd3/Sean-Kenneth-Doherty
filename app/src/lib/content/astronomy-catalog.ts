import type { CatalogRow, MpcBatch } from './astronomy-types';
import catalog from './astronomy/catalog.json';

/** Slim rows for the summary page (no observations) and the MPC batch ledger. */
export const catalogRows = catalog.objects as CatalogRow[];
export const mpcBatches = catalog.batches as MpcBatch[];
