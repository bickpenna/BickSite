import { defineArrayMember, defineField, defineType } from 'sanity';
import { paragraphsField, stringField } from './objects';
import { validateRequiredText } from './validation';

export const portfolioProfile = defineType({
  name: 'portfolioProfile',
  title: 'Profilo',
  type: 'document',
  fields: [
    stringField('firstName', 'Nome', true),
    stringField('lastName', 'Cognome', true),
    stringField('nickname', 'Nickname', true),
    stringField('headline', 'Posizionamento', true),
    defineField({
      name: 'shortBio',
      title: 'Biografia breve',
      description: 'Riepilogo mostrato nella homepage e all’inizio del CV.',
      type: 'text',
      validation: (rule) => rule.required().custom(validateRequiredText),
    }),
    defineField({
      name: 'image',
      title: 'Immagine della homepage',
      description:
        'Foto o illustrazione accanto alla presentazione. Facoltativa; compilare il testo alternativo quando si seleziona un’immagine.',
      type: 'portfolioImage',
    }),
    paragraphsField('fullBio', 'Biografia completa · paragrafi'),
    defineField({
      name: 'location',
      title: 'Località',
      type: 'object',
      fields: [
        stringField('city', 'Città', true),
        stringField('region', 'Regione'),
        stringField('country', 'Paese'),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'contacts',
      title: 'Contatti',
      type: 'object',
      fields: [
        defineField({ name: 'email', title: 'Email', type: 'portfolioEmailContact' }),
        defineField({ name: 'phone', title: 'Telefono', type: 'portfolioContact' }),
      ],
    }),
    defineField({
      name: 'socials',
      title: 'Social',
      type: 'array',
      of: [defineArrayMember({ type: 'portfolioSocial' })],
    }),
    stringField('contactsTitle', 'Titolo della sezione contatti'),
  ],
  preview: { select: { title: 'nickname', subtitle: 'headline' } },
});
