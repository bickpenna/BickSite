/** All allowlists match exact hosts, never subdomains or string suffixes. */
export interface ContentPolicy {
  linkHosts: readonly string[];
  imageHosts: readonly string[];
}

export const defaultContentPolicy: ContentPolicy = Object.freeze({
  linkHosts: Object.freeze([]),
  imageHosts: Object.freeze([]),
});

export function record(value: unknown, field: string): Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(`${field}: expected an object`);
  }
  return value as Record<string, unknown>;
}

export function text(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim())
    throw new TypeError(`${field}: expected non-empty text`);
  return value.trim();
}

export function optionalText(value: unknown, field: string): string | undefined {
  if (value == null) return undefined;
  if (typeof value !== 'string') throw new TypeError(`${field}: expected text`);
  return value.trim() || undefined;
}

export function list(value: unknown, field: string): unknown[] {
  if (value == null) return [];
  if (!Array.isArray(value)) throw new TypeError(`${field}: expected an array`);
  return value;
}

export function texts(value: unknown, field: string): string[] {
  return list(value, field).map((item) => text(item, field));
}

export function boolean(value: unknown, field: string): boolean {
  if (value == null) return false;
  if (typeof value !== 'boolean') throw new TypeError(`${field}: expected a boolean`);
  return value;
}

/** Omit absent fields altogether, including with exactOptionalPropertyTypes enabled. */
export function optional<K extends string, T>(key: K, value: T | undefined): Partial<Record<K, T>> {
  return value === undefined ? {} : ({ [key]: value } as Record<K, T>);
}

export function optionalBoolean(value: unknown, field: string): boolean | undefined {
  return value == null ? undefined : boolean(value, field);
}

export function partialDate(value: unknown, field: string): string | undefined {
  const date = optionalText(value, field);
  if (date === undefined) return undefined;
  if (!/^(?!0000)\d{4}(?:-(?:0[1-9]|1[0-2]))?$/.test(date)) {
    throw new TypeError(`${field}: expected YYYY or YYYY-MM`);
  }
  return date;
}

export function year(value: unknown, field: string): string | undefined {
  const result = partialDate(value, field);
  if (result !== undefined && result.length !== 4) throw new TypeError(`${field}: expected YYYY`);
  return result;
}

export function period(entry: Record<string, unknown>) {
  const startDate = partialDate(entry.startDate, 'startDate');
  const endDate = partialDate(entry.endDate, 'endDate');
  const isCurrent = boolean(entry.isCurrent, 'isCurrent');
  if (isCurrent && endDate !== undefined)
    throw new TypeError('endDate: current entries cannot have an end date');
  if (startDate !== undefined && endDate !== undefined) {
    const precision = Math.min(startDate.length, endDate.length);
    if (startDate.slice(0, precision) > endDate.slice(0, precision))
      throw new TypeError('endDate: precedes startDate');
  }
  return { ...optional('startDate', startDate), ...optional('endDate', endDate), isCurrent };
}

export function slug(value: unknown): string {
  const result = text(value, 'slug');
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(result))
    throw new TypeError('slug: expected a lowercase path segment');
  return result;
}

export function httpsUrl(value: unknown, hosts: readonly string[], field: string): string {
  const source = text(value, field);
  // URL() repairs some malformed URLs; reject those instead of silently repairing them.
  if (!/^https:\/\//i.test(source) || /[\s\\]/.test(source))
    throw new TypeError(`${field}: expected an HTTPS URL`);
  const url = new URL(source);
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.port ||
    !hosts.includes(url.hostname)
  ) {
    throw new TypeError(`${field}: URL host or credentials not allowed`);
  }
  return url.href;
}

export function optionalUrl(
  value: unknown,
  hosts: readonly string[],
  field: string,
): string | undefined {
  const source = optionalText(value, field);
  return source === undefined ? undefined : httpsUrl(source, hosts, field);
}
