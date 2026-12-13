import {
  optionalText,
  partialDate,
  period,
  record,
  slug,
  text,
  year,
} from '../../../src/domain/validation.ts';
import {
  categoryColor,
  informationLink,
  normalizeInformationPage,
} from '../../../src/domain/site-settings.ts';

/** Use the same pure rules in Studio and adapters, without importing Sanity into the domain. */
function validate(check: () => unknown): true | string {
  try {
    check();
    return true;
  } catch (error) {
    return error instanceof Error ? error.message : 'Invalid value';
  }
}

export const validateRequiredText = (value: unknown) => validate(() => text(value, 'text'));
export const validateOptionalText = (value: unknown) => validate(() => optionalText(value, 'text'));
export const validatePartialDate = (value: unknown) => validate(() => partialDate(value, 'date'));
export const validateYear = (value: unknown) => validate(() => year(value, 'year'));
export const validateSlug = (value: unknown) => validate(() => slug(record(value, 'slug').current));
export const validatePeriod = (value: unknown) =>
  value == null ? true : validate(() => period(record(value, 'period')));
export const validateCategoryColor = (value: unknown) => validate(() => categoryColor(value));
export const validateInformationLink = (value: unknown) => validate(() => informationLink(value));
export const validateInformationPage = (value: unknown) =>
  value == null ? true : validate(() => normalizeInformationPage(value));
