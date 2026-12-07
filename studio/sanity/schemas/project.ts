import { defineArrayMember, defineField, defineType } from 'sanity';
import { paragraphsField, stringField, stringsField } from './objects';
import { validateRequiredText, validateSlug, validateYear } from './validation';

export const portfolioProject = defineType({
  name: 'portfolioProject', title: 'Progetto · nuovo dominio', type: 'document',
  fields: [
    { ...stringField('id', 'Identificatore stabile', true), description: 'Identità del progetto indipendente dal CMS. Deve essere univoca e restare stabile anche quando cambia lo slug.' },
    stringField('title', 'Titolo', true),
    defineField({ name: 'slug', title: 'Percorso', type: 'slug', options: { source: 'title', maxLength: 96 }, validation: (rule) => rule.required().custom(validateSlug) }),
    defineField({ name: 'summary', title: 'Riepilogo', type: 'text', validation: (rule) => rule.required().custom(validateRequiredText) }),
    paragraphsField('description', 'Descrizione · paragrafi'), stringField('role', 'Ruolo'),
    defineField({ name: 'year', title: 'Anno', type: 'string', validation: (rule) => rule.custom(validateYear) }),
    defineField({ name: 'featured', title: 'In evidenza', type: 'boolean', initialValue: false }),
    stringsField('tags', 'Etichette'), stringsField('stack', 'Tecnologie'),
    defineField({
      name: 'links', title: 'Collegamenti', type: 'object',
      fields: ['liveUrl', 'repoUrl', 'demoUrl'].map((name) => defineField({ name, type: 'url', validation: (rule) => rule.uri({ scheme: ['https'], allowCredentials: false }) })),
    }),
    defineField({
      name: 'redesignComparison', title: 'Confronto rifacimento', type: 'object',
      fields: ['beforeImage', 'afterImage'].map((name) => defineField({ name, type: 'portfolioImage' })),
    }),
    defineField({ name: 'gallery', title: 'Galleria', type: 'array', of: [defineArrayMember({ type: 'portfolioImage' })] }),
    defineField({ name: 'order', title: 'Ordine editoriale', type: 'number', initialValue: 0, validation: (rule) => rule.integer().min(0) }),
  ],
  orderings: [{ title: 'Ordine editoriale', name: 'portfolioOrder', by: [{ field: 'order', direction: 'asc' }, { field: 'title', direction: 'asc' }, { field: 'id', direction: 'asc' }] }],
});
