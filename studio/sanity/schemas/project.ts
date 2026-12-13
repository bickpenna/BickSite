import { defineArrayMember, defineField, defineType } from 'sanity';
import { paragraphsField, stringField, stringsField } from './objects';
import { validateRequiredText, validateSlug, validateYear } from './validation';
import { HOME_PROJECT_LIMIT } from '../../../src/config/portfolio.ts';

const paragraphLinkHelp =
  'Link nel testo: [Curriculum](/cv/), [In questa pagina](#id-della-sezione), [Sito esterno](https://dominio-autorizzato.it/). Rosa: altra pagina; verde: stessa pagina; giallo: esterno. I domini esterni devono essere autorizzati nella configurazione del sito. HTML e Markdown completo non sono abilitati.';

export const portfolioProject = defineType({
  name: 'portfolioProject',
  title: 'Progetto',
  type: 'document',
  fields: [
    {
      ...stringField('id', 'Identificatore stabile', true),
      description:
        'Identità del progetto indipendente dal CMS. Deve essere univoca e restare stabile anche quando cambia lo slug.',
    },
    stringField('title', 'Titolo', true),
    defineField({
      name: 'slug',
      title: 'Percorso',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required().custom(validateSlug),
    }),
    defineField({
      name: 'summary',
      title: 'Riepilogo',
      type: 'text',
      validation: (rule) => rule.required().custom(validateRequiredText),
    }),
    defineField({
      name: 'category',
      title: 'Categoria e colore',
      type: 'reference',
      to: [{ type: 'portfolioProjectCategory' }],
      validation: (rule) => rule.required(),
      description:
        'Il nome e il colore vengono dalla categoria: modificarla aggiorna tutti i progetti collegati.',
    }),
    {
      ...paragraphsField('description', 'Descrizione semplice · paragrafi'),
      description: paragraphLinkHelp,
      hidden: ({ document }) =>
        !!document && Array.isArray(document.story) && document.story.length > 0,
    },
    defineField({
      name: 'story',
      title: 'Racconto illustrato',
      type: 'array',
      description:
        'Ogni sezione unisce un titolo, i suoi paragrafi e le immagini pertinenti. Trascina le sezioni per riordinarle.',
      of: [
        defineArrayMember({
          name: 'projectStorySection',
          title: 'Sezione del racconto',
          type: 'object',
          fields: [
            stringField('title', 'Titolo', true),
            { ...paragraphsField('paragraphs', 'Testo'), description: paragraphLinkHelp },
            defineField({
              name: 'images',
              title: 'Immagini di questa sezione',
              type: 'array',
              of: [defineArrayMember({ type: 'portfolioImage' })],
            }),
          ],
          preview: { select: { title: 'title', media: 'images.0' } },
        }),
      ],
    }),
    stringField('role', 'Ruolo'),
    defineField({
      name: 'year',
      title: 'Anno',
      type: 'string',
      validation: (rule) => rule.custom(validateYear),
    }),
    defineField({
      name: 'featured',
      title: 'In evidenza nella homepage',
      type: 'boolean',
      initialValue: false,
      description: `Puoi scegliere al massimo ${HOME_PROJECT_LIMIT} progetti. L’ordine è quello editoriale; tutti gli altri restano nella pagina Progetti.`,
      validation: (rule) =>
        rule.custom(async (value, context) => {
          if (!value || !context.document?._id) return true;
          const id = context.document._id.replace(/^drafts\./, '');
          const count = await context
            .getClient({ apiVersion: '2026-03-01' })
            .withConfig({ perspective: 'drafts', useCdn: false })
            .fetch<number>(
              'count(*[_type == "portfolioProject" && featured == true && !(_id in [$id, $draftId])])',
              { id, draftId: `drafts.${id}` },
            );
          return count < HOME_PROJECT_LIMIT
            ? true
            : `Hai già selezionato ${HOME_PROJECT_LIMIT} progetti per la homepage. Disattiva prima un altro progetto.`;
        }),
    }),
    stringsField('tags', 'Etichette'),
    stringsField('stack', 'Tecnologie'),
    defineField({
      name: 'links',
      title: 'Collegamenti',
      type: 'object',
      fields: ['liveUrl', 'repoUrl', 'demoUrl'].map((name) =>
        defineField({
          name,
          type: 'url',
          validation: (rule) => rule.uri({ scheme: ['https'], allowCredentials: false }),
        }),
      ),
    }),
    defineField({
      name: 'redesignComparison',
      title: 'Confronto rifacimento',
      type: 'object',
      fields: ['beforeImage', 'afterImage'].map((name) =>
        defineField({ name, type: 'portfolioImage' }),
      ),
    }),
    defineField({
      name: 'gallery',
      title: 'Galleria',
      type: 'array',
      of: [defineArrayMember({ type: 'portfolioImage' })],
    }),
    defineField({
      name: 'order',
      title: 'Ordine editoriale',
      description:
        'Ordine manuale su homepage e archivio. I numeri più piccoli vengono prima; la categoria non cambia l’ordine.',
      type: 'number',
      initialValue: 0,
      validation: (rule) => rule.integer().min(0),
    }),
  ],
  orderings: [
    {
      title: 'Ordine editoriale',
      name: 'portfolioOrder',
      by: [
        { field: 'order', direction: 'asc' },
        { field: 'title', direction: 'asc' },
        { field: 'id', direction: 'asc' },
      ],
    },
  ],
});
