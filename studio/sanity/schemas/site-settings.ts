import { defineArrayMember, defineField, defineType } from 'sanity';
import { paragraphsField, stringField } from './objects';
import { validateInformationLink, validateInformationPage, validateSlug } from './validation';

const informationPage = defineType({
  name: 'portfolioInformationPage',
  title: 'Pagina informativa',
  type: 'object',
  fields: [
    stringField('title', 'Titolo', true),
    stringField('description', 'Introduzione e descrizione nei motori di ricerca', true),
    defineField({
      name: 'sections',
      title: 'Sezioni',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'informationSection',
          title: 'Sezione',
          type: 'object',
          fields: [
            {
              ...stringField('id', 'Riferimento della sezione', true),
              description:
                'Nome breve senza spazi, per esempio dati-di-navigazione. Deve essere diverso per ogni sezione.',
              validation: (rule) =>
                rule.required().custom((value) => validateSlug({ current: value })),
            },
            stringField('title', 'Titolo', true),
            paragraphsField('paragraphs', 'Paragrafi'),
            defineField({
              name: 'links',
              title: 'Collegamenti',
              type: 'array',
              of: [
                defineArrayMember({
                  name: 'informationLink',
                  type: 'object',
                  fields: [
                    stringField('label', 'Testo del collegamento', true),
                    defineField({
                      name: 'href',
                      title: 'Destinazione',
                      type: 'string',
                      validation: (rule) => rule.required().custom(validateInformationLink),
                    }),
                  ],
                  preview: { select: { title: 'label', subtitle: 'href' } },
                }),
              ],
            }),
          ],
          preview: { select: { title: 'title' } },
        }),
      ],
    }),
  ],
  validation: (rule) => rule.custom(validateInformationPage),
});

export const portfolioSiteSettings = defineType({
  name: 'portfolioSiteSettings',
  title: 'Impostazioni del sito',
  type: 'document',
  fields: [
    defineField({
      name: 'favicon',
      title: 'Favicon',
      type: 'image',
      options: { accept: 'image/png,image/svg+xml', hotspot: false },
      description:
        'Icona della scheda del browser. Carica un PNG quadrato di almeno 64 × 64 px oppure un SVG quadrato. Puoi sostituirla dalla libreria immagini.',
      validation: (rule) =>
        rule.assetRequired().custom(async (value, context) => {
          const id = value?.asset?._ref;
          if (!id) return true;
          const asset = await context
            .getClient({ apiVersion: '2026-03-01' })
            .fetch<{
              mimeType: string;
              metadata?: { dimensions?: { width: number; height: number } };
            } | null>('*[_id == $id][0]{mimeType, metadata{dimensions}}', { id });
          if (!asset) return 'Immagine non disponibile';
          if (!['image/png', 'image/svg+xml'].includes(asset.mimeType))
            return 'Scegli un file PNG o SVG';
          const dimensions = asset.metadata?.dimensions;
          if (!dimensions || dimensions.width !== dimensions.height)
            return 'Scegli un’immagine quadrata';
          return asset.mimeType === 'image/svg+xml' || dimensions.width >= 64
            ? true
            : 'Il PNG deve essere di almeno 64 × 64 px';
        }),
    }),
    defineField({
      name: 'privacyEmail',
      title: 'Email pubblica per la privacy',
      type: 'email',
      validation: (rule) => rule.required(),
      description:
        'Compare nell’informativa. Non viene aggiunta automaticamente agli altri recapiti del profilo.',
    }),
    stringField('legalUpdated', 'Data di aggiornamento delle informative', true),
    defineField({
      name: 'privacy',
      title: 'Privacy e cookie',
      type: 'portfolioInformationPage',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'licenses',
      title: 'Licenze e crediti',
      type: 'portfolioInformationPage',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { prepare: () => ({ title: 'Impostazioni del sito' }) },
});

export const siteSettingsSchemas = [informationPage, portfolioSiteSettings];
