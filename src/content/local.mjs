import home from './home.json' with { type: 'json' };

/** @param {unknown} value */
function requiredText(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError('Il titolo e la descrizione della homepage sono obbligatori.');
  }
  return value.trim();
}

/** @param {{ title?: unknown, description?: unknown } | null} entry */
export function readHome(entry) {
  return {
    title: requiredText(entry?.title),
    description: requiredText(entry?.description),
  };
}

export const localProvider = {
  async getHome() {
    return readHome(home);
  },
};
