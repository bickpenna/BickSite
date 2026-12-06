/** @param {unknown} value @param {string} field */
export function readDocument(value, field) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(`${field}: è richiesto un documento.`);
  }
  return /** @type {Record<string, unknown>} */ (value);
}

/** @param {unknown} value @param {string} field */
export function readText(value, field) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError(`${field}: è richiesto un testo non vuoto.`);
  }
  return value.trim();
}

/** @param {unknown} value @param {string} field */
export function readOptionalText(value, field) {
  if (value == null) return '';
  if (typeof value !== 'string') throw new TypeError(`${field}: testo non valido.`);
  return value.trim();
}

/** @param {unknown} value @param {string} field */
export function readList(value, field) {
  if (value == null) return [];
  if (!Array.isArray(value)) throw new TypeError(`${field}: elenco non valido.`);
  return /** @type {unknown[]} */ (value);
}
