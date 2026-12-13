import { defineArrayMember, defineField, defineType } from 'sanity';
import {
  validateOptionalText,
  validatePartialDate,
  validatePeriod,
  validateRequiredText,
  validateYear,
} from './validation';

export const stringField = (name: string, title: string, required = false) =>
  defineField({
    name,
    title,
    type: 'string',
    validation: (rule) =>
      required ? rule.required().custom(validateRequiredText) : rule.custom(validateOptionalText),
  });

export const paragraphsField = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [
      defineArrayMember({
        type: 'text',
        validation: (rule) => rule.required().custom(validateRequiredText),
      }),
    ],
  });

export const stringsField = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [
      defineArrayMember({
        type: 'string',
        validation: (rule) => rule.required().custom(validateRequiredText),
      }),
    ],
  });

export const periodFields = () => [
  ...['startDate', 'endDate'].map((name) =>
    defineField({
      name,
      title: name === 'startDate' ? 'Inizio' : 'Fine',
      type: 'string',
      description: 'Solo YYYY o YYYY-MM, secondo la precisione disponibile.',
      validation: (rule) => rule.custom(validatePartialDate),
    }),
  ),
  defineField({ name: 'isCurrent', title: 'In corso', type: 'boolean', initialValue: false }),
];

const contact = defineType({
  name: 'portfolioContact',
  title: 'Contatto',
  type: 'object',
  fields: [
    stringField('value', 'Valore', true),
    defineField({
      name: 'isPublic',
      title: 'Mostra pubblicamente',
      type: 'boolean',
      initialValue: false,
    }),
  ],
});

const emailContact = defineType({
  name: 'portfolioEmailContact',
  title: 'Email',
  type: 'object',
  fields: [
    defineField({
      name: 'value',
      title: 'Email',
      type: 'email',
      validation: (rule) =>
        rule
          .required()
          .custom((value) =>
            typeof value === 'string' && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value.trim())
              ? true
              : 'Email non valida',
          ),
    }),
    defineField({
      name: 'isPublic',
      title: 'Mostra pubblicamente',
      type: 'boolean',
      initialValue: false,
    }),
  ],
});

const social = defineType({
  name: 'portfolioSocial',
  title: 'Profilo social',
  type: 'object',
  fields: [
    stringField('platform', 'Piattaforma', true),
    stringField('handle', 'Handle'),
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
      validation: (rule) => rule.required().uri({ scheme: ['https'], allowCredentials: false }),
    }),
    defineField({
      name: 'featured',
      title: 'Mostra nella homepage',
      type: 'boolean',
      initialValue: true,
    }),
  ],
});

const experience = defineType({
  name: 'portfolioExperience',
  title: 'Esperienza',
  type: 'object',
  fields: [
    stringField('role', 'Ruolo', true),
    stringField('organization', 'Organizzazione', true),
    stringField('employmentType', 'Tipo di incarico'),
    stringField('location', 'Località'),
    ...periodFields(),
    stringField('periodLabel', 'Periodo personalizzato'),
    defineField({
      name: 'summary',
      title: 'Riepilogo',
      type: 'text',
      validation: (rule) => rule.custom(validateOptionalText),
    }),
    stringsField('highlights', 'Risultati e attività'),
  ],
  validation: (rule) => rule.custom(validatePeriod),
  preview: { select: { title: 'role', subtitle: 'organization' } },
});

const education = defineType({
  name: 'portfolioEducation',
  title: 'Formazione',
  type: 'object',
  fields: [
    stringField('institution', 'Istituto', true),
    stringField('department', 'Dipartimento'),
    stringField('degree', 'Titolo', true),
    stringField('fieldOfStudy', 'Ambito', true),
    ...periodFields(),
    stringField('notes', 'Note'),
  ],
  validation: (rule) => rule.custom(validatePeriod),
});

const skill = defineType({
  name: 'portfolioSkill',
  title: 'Competenza',
  type: 'object',
  fields: [
    stringField('name', 'Nome', true),
    stringField('level', 'Livello'),
    defineField({ name: 'featured', title: 'In evidenza', type: 'boolean' }),
  ],
});

const skillGroup = defineType({
  name: 'portfolioSkillGroup',
  title: 'Gruppo di competenze',
  type: 'object',
  fields: [
    stringField('category', 'Categoria', true),
    defineField({
      name: 'items',
      title: 'Competenze',
      type: 'array',
      of: [defineArrayMember({ type: 'portfolioSkill' })],
    }),
  ],
});

const language = defineType({
  name: 'portfolioLanguage',
  title: 'Lingua',
  type: 'object',
  fields: [stringField('language', 'Lingua', true), stringField('fluency', 'Livello', true)],
});

const license = defineType({
  name: 'portfolioLicense',
  title: 'Patente o certificazione',
  type: 'object',
  fields: [
    stringField('title', 'Titolo', true),
    stringField('issuer', 'Ente'),
    defineField({
      name: 'year',
      title: 'Anno',
      type: 'string',
      validation: (rule) => rule.custom(validateYear),
    }),
    stringField('notes', 'Note'),
  ],
});

const image = defineType({
  name: 'portfolioImage',
  title: 'Immagine portfolio',
  type: 'image',
  options: { hotspot: true },
  fields: [stringField('alt', 'Testo alternativo', true), stringField('caption', 'Didascalia')],
});

export const portfolioObjects = [
  contact,
  emailContact,
  social,
  experience,
  education,
  skill,
  skillGroup,
  language,
  license,
  image,
];
