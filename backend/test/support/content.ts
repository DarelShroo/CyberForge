import { fileURLToPath } from 'node:url';
import { readContent } from '../../src/catalog/content-reader.js';

export const REPO = fileURLToPath(new URL('../../../', import.meta.url));
/** El contenido real del repositorio, tal y como se publica. */
export const bundle = await readContent(`${REPO}content`);
