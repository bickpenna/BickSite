import { defineArrayMember, defineField, defineType } from 'sanity';

export const portfolioResume = defineType({
  name: 'portfolioResume', title: 'Curriculum · nuovo dominio', type: 'document',
  fields: [
    ['work', 'Esperienze lavorative', 'portfolioExperience'],
    ['volunteer', 'Volontariato e Servizio Civile', 'portfolioExperience'],
    ['education', 'Formazione', 'portfolioEducation'],
    ['skillGroups', 'Competenze', 'portfolioSkillGroup'],
    ['languages', 'Lingue', 'portfolioLanguage'],
    ['licenses', 'Patenti e certificazioni', 'portfolioLicense'],
  ].map(([name, title, type]) => defineField({ name: name!, title: title!, type: 'array', of: [defineArrayMember({ type: type! })] })),
});
