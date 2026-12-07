import { defineArrayMember, defineField, defineType } from 'sanity';
import { paragraphsField, stringField } from './objects';
import { validateRequiredText } from './validation';

export const portfolioProfile = defineType({
  name: 'portfolioProfile', title: 'Profilo · nuovo dominio', type: 'document',
  fields: [
    stringField('firstName', 'Nome', true), stringField('lastName', 'Cognome', true),
    stringField('nickname', 'Nickname', true), stringField('headline', 'Posizionamento', true),
    defineField({ name: 'shortBio', title: 'Biografia breve', type: 'text', validation: (rule) => rule.required().custom(validateRequiredText) }),
    paragraphsField('fullBio', 'Biografia completa · paragrafi'),
    defineField({ name: 'location', title: 'Località', type: 'object', fields: [stringField('city', 'Città', true), stringField('region', 'Regione'), stringField('country', 'Paese')], validation: (rule) => rule.required() }),
    defineField({
      name: 'contacts', title: 'Contatti', type: 'object', validation: (rule) => rule.required(),
      fields: [
        defineField({ name: 'email', title: 'Email', type: 'portfolioEmailContact', validation: (rule) => rule.required() }),
        defineField({ name: 'phone', title: 'Telefono', type: 'portfolioContact' }),
      ],
    }),
    defineField({ name: 'socials', title: 'Social', type: 'array', of: [defineArrayMember({ type: 'portfolioSocial' })] }),
  ],
  preview: { select: { title: 'nickname', subtitle: 'headline' } },
});
