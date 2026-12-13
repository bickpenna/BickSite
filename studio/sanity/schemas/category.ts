import { defineField, defineType } from 'sanity';
import { stringField } from './objects';
import { validateSlug, validateCategoryColor } from './validation';
import { CategoryColorInput } from '../components/CategoryColorInput';

export const portfolioProjectCategory = defineType({
  name: 'portfolioProjectCategory',
  title: 'Categoria progetto',
  type: 'document',
  fields: [
    stringField('title', 'Nome', true),
    defineField({
      name: 'slug',
      title: 'Identificatore',
      type: 'slug',
      options: { source: 'title' },
      validation: (rule) => rule.required().custom(validateSlug),
    }),
    defineField({
      name: 'color',
      title: 'Colore',
      type: 'string',
      initialValue: '#111827',
      description:
        'Scegli un colore della penna a quattro colori oppure un colore personalizzato. Il colore viene salvato nella categoria e condiviso dai suoi progetti.',
      components: { input: CategoryColorInput },
      validation: (rule) => rule.required().custom(validateCategoryColor),
    }),
  ],
  preview: { select: { title: 'title', subtitle: 'color' } },
});
