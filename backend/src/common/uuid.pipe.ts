import { Injectable, type PipeTransform } from '@nestjs/common';
import { notFound } from './errors.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Un UUID de la ruta, siempre en minúsculas: la base lo trata como el mismo valor en mayúsculas, pero cualquier
 * comparación o anotación de texto no. Si no lo es, 404 con el mensaje de la ruta (lo ajeno es como lo inexistente).
 */
@Injectable()
export class LowerUuidPipe implements PipeTransform<unknown, string> {
  constructor(private readonly message: string) {}

  transform(value: unknown): string {
    if (typeof value !== 'string' || !UUID.test(value)) throw notFound(this.message);
    return value.toLowerCase();
  }
}

export const uuidParam = (message: string) => new LowerUuidPipe(message);
