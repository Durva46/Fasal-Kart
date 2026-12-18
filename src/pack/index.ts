import rawPack from './servicePack.json';
import type { ServicePack } from './schema';
import { validateServicePack } from './validator';

export * from './schema';
export * from './validator';

const validation = validateServicePack(rawPack);

export const PACK_VALIDATION_RESULT = validation;

/**
 * Validated, swappable citizen service pack loaded from src/pack/servicePack.json.
 */
export const SERVICE_PACK: ServicePack = rawPack as ServicePack;
