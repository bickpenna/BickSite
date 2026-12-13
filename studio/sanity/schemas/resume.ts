import { defineArrayMember, defineField, defineType } from 'sanity';
import { stringField } from './objects';

export const portfolioResume = defineType({
  name: 'portfolioResume',
  title: 'Curriculum',
  type: 'document',
  fields: [
    stringField('workTitle', 'Titolo della sezione lavoro'),
    stringField('volunteerTitle', 'Titolo della sezione volontariato e attività istituzionali'),
    ...[
      ['work', 'Esperienze lavorative', 'portfolioExperience'],
      ['volunteer', 'Volontariato e attività istituzionali', 'portfolioExperience'],
      ['education', 'Formazione', 'portfolioEducation'],
      ['skillGroups', 'Competenze', 'portfolioSkillGroup'],
      ['languages', 'Lingue', 'portfolioLanguage'],
      ['licenses', 'Patenti e certificazioni', 'portfolioLicense'],
    ].map(([name, title, type]) =>
      defineField({
        name: name!,
        title: title!,
        type: 'array',
        description: 'Trascina le voci per scegliere il loro ordine sul sito.',
        of: [defineArrayMember({ type: type! })],
      }),
    ),
  ],
});
