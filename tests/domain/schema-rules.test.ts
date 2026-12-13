import assert from 'node:assert/strict';
import test from 'node:test';
import {
  validateOptionalText,
  validatePartialDate,
  validatePeriod,
  validateRequiredText,
  validateSlug,
  validateYear,
  validateCategoryColor,
  validateInformationLink,
  validateInformationPage,
} from '../../studio/sanity/schemas/validation.ts';

test('Studio validation reuses the same text, slug, partial date and period rules', () => {
  assert.equal(validateRequiredText(' text '), true);
  assert.equal(typeof validateRequiredText(' '), 'string');
  assert.equal(validateOptionalText(undefined), true);
  assert.equal(validateOptionalText(''), true);
  assert.equal(typeof validateOptionalText(42), 'string');
  assert.equal(validatePartialDate('2024'), true);
  assert.equal(validatePartialDate('2024-12'), true);
  assert.equal(typeof validatePartialDate('2024-13'), 'string');
  assert.equal(validateYear('2024'), true);
  assert.equal(typeof validateYear('2024-01'), 'string');
  assert.equal(validateSlug({ current: 'example-project' }), true);
  assert.equal(typeof validateSlug({ current: '../invalid' }), 'string');
  assert.equal(validatePeriod(undefined), true);
  assert.equal(validatePeriod({}), true);
  assert.equal(validatePeriod({ startDate: '2024-12', endDate: '2024' }), true);
  assert.equal(typeof validatePeriod({ startDate: '2025', endDate: '2024' }), 'string');
  assert.equal(typeof validatePeriod({ isCurrent: true, endDate: '2024' }), 'string');
});

test('Studio riusa i vincoli di colori e collegamenti delle informative', () => {
  assert.equal(validateCategoryColor('#1d4ed8'), true);
  assert.equal(typeof validateCategoryColor('red'), 'string');
  assert.equal(validateInformationLink('/licenses/bicksite-MIT.txt'), true);
  assert.equal(typeof validateInformationLink('https://evil.test'), 'string');
  assert.equal(validateInformationPage(undefined), true);
  assert.equal(
    validateInformationPage({ title: 'Privacy', description: 'Dati', sections: [] }),
    true,
  );
  assert.equal(typeof validateInformationPage({}), 'string');
});
