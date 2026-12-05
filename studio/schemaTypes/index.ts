import { defineArrayMember, defineField, defineType } from 'sanity';

const cvDatePattern = /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/;

const accessibleImage = defineType({
  name: 'accessibleImage', title: 'Immagine', type: 'image', options: { hotspot: true },
  fields: [defineField({ name: 'alt', title: 'Testo alternativo', type: 'string', validation: (rule) => rule.required() })],
});

const home = defineType({
  name: 'home', title: 'Homepage', type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Titolo', type: 'string', validation: (rule) => rule.required().min(1) }),
    defineField({ name: 'description', title: 'Descrizione', type: 'text', rows: 3, validation: (rule) => rule.required().min(1) }),
    defineField({ name: 'featuredProjects', title: 'Progetti in evidenza', type: 'array', of: [defineArrayMember({ type: 'reference', to: [{ type: 'project' }] })], validation: (rule) => rule.unique() }),
  ],
});

const experience = defineType({
  name: 'experience', title: 'Esperienza', type: 'object',
  fields: [
    defineField({ name: 'role', title: 'Ruolo', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'organization', title: 'Organizzazione', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'category', title: 'Sezione del CV', type: 'string', initialValue: 'work', options: { list: [{ title: 'Esperienza professionale', value: 'work' }, { title: 'Attività tecnica', value: 'technical' }, { title: 'Attività istituzionale', value: 'institutional' }, { title: 'Volontariato', value: 'volunteering' }] } }),
    defineField({ name: 'startDate', title: 'Inizio', description: 'Anno, anno-mese o data completa: 2026, 2026-03, 2026-03-15. Non aggiungere dettagli sconosciuti.', type: 'string', validation: (rule) => rule.regex(cvDatePattern) }),
    defineField({ name: 'endDate', title: 'Fine', description: 'Stessi formati dell’inizio. Lasciare vuoto per un’esperienza in corso o con periodo descritto a parte.', type: 'string', validation: (rule) => rule.regex(cvDatePattern) }),
    defineField({ name: 'periodLabel', title: 'Nota sul periodo', description: 'Per esempio: attività periodica o incarichi saltuari. Obbligatoria se non è disponibile una data iniziale.', type: 'string' }),
    defineField({ name: 'description', title: 'Descrizione', type: 'text' }),
  ],
  preview: { select: { title: 'role', subtitle: 'organization' } },
});

const education = defineType({
  name: 'education', title: 'Formazione', type: 'object',
  fields: [
    defineField({ name: 'qualification', title: 'Titolo o percorso', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'institution', title: 'Istituto', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'startDate', title: 'Inizio', description: 'Anno, anno-mese o data completa, secondo le informazioni disponibili.', type: 'string', validation: (rule) => rule.regex(cvDatePattern) }),
    defineField({ name: 'endDate', title: 'Fine', description: 'Lasciare vuoto per un percorso in corso.', type: 'string', validation: (rule) => rule.regex(cvDatePattern) }),
    defineField({ name: 'periodLabel', title: 'Nota sul periodo', type: 'string' }),
    defineField({ name: 'description', title: 'Descrizione', type: 'text' }),
  ],
  preview: { select: { title: 'qualification', subtitle: 'institution' } },
});

const profile = defineType({
  name: 'profile', title: 'Profilo e CV', type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Nome', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'headline', title: 'Presentazione breve', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'biography', title: 'Biografia', type: 'text' }),
    defineField({ name: 'location', title: 'Località', type: 'string' }),
    defineField({ name: 'photo', title: 'Foto', type: 'accessibleImage' }),
    defineField({ name: 'experiences', title: 'Esperienze', type: 'array', of: [defineArrayMember({ type: 'experience' })] }),
    defineField({ name: 'education', title: 'Formazione', type: 'array', of: [defineArrayMember({ type: 'education' })] }),
    defineField({ name: 'skills', title: 'Competenze tecniche', description: 'Un elemento per competenza o area tecnica.', type: 'array', of: [defineArrayMember({ type: 'string' })], validation: (rule) => rule.unique() }),
    defineField({ name: 'languages', title: 'Lingue e livelli', type: 'array', of: [defineArrayMember({ type: 'string' })], validation: (rule) => rule.unique() }),
    defineField({ name: 'projects', title: 'Progetti del CV', type: 'array', of: [defineArrayMember({ type: 'reference', to: [{ type: 'project' }], weak: true })], validation: (rule) => rule.unique() }),
    defineField({ name: 'contactEmail', title: 'Email pubblica di contatto', type: 'email' }),
    defineField({ name: 'contactPhone', title: 'Telefono', type: 'string' }),
    defineField({ name: 'drivingLicenses', title: 'Patenti', type: 'array', of: [defineArrayMember({ type: 'string' })], validation: (rule) => rule.unique() }),
    defineField({ name: 'interests', title: 'Interessi', type: 'array', of: [defineArrayMember({ type: 'string' })], validation: (rule) => rule.unique() }),
    defineField({ name: 'declarations', title: 'Dichiarazioni del CV', type: 'text' }),
    defineField({ name: 'editorialNotes', title: 'Note interne di revisione', description: 'Promemoria editoriali, esclusi dalle query del sito.', type: 'text' }),
    defineField({ name: 'cv', title: 'CV scaricabile', description: 'PDF da aggiornare insieme ai contenuti del curriculum.', type: 'file', options: { accept: '.pdf' } }),
  ],
});

const project = defineType({
  name: 'project', title: 'Progetto', type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Titolo', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'slug', title: 'Percorso', type: 'slug', options: { source: 'title', maxLength: 96 }, validation: (rule) => rule.required() }),
    defineField({ name: 'summary', title: 'Descrizione breve', type: 'text', rows: 3, validation: (rule) => rule.required() }),
    defineField({ name: 'role', title: 'Il mio ruolo', type: 'string' }),
    defineField({ name: 'cover', title: 'Copertina', type: 'accessibleImage' }),
    defineField({ name: 'technologies', title: 'Tecnologie', type: 'array', of: [defineArrayMember({ type: 'string' })], validation: (rule) => rule.unique() }),
    defineField({ name: 'website', title: 'Sito del progetto', type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'repository', title: 'Repository', type: 'url', validation: (rule) => rule.uri({ scheme: ['https'] }) }),
    defineField({ name: 'caseStudy', title: 'Caso studio', type: 'array', of: [defineArrayMember({ type: 'block' })] }),
    defineField({ name: 'gallery', title: 'Schermate', type: 'array', of: [defineArrayMember({ type: 'accessibleImage' })] }),
    defineField({ name: 'order', title: 'Ordine nell’elenco', type: 'number', initialValue: 0, validation: (rule) => rule.integer().min(0) }),
    defineField({ name: 'editorialNotes', title: 'Note interne di revisione', description: 'Informazioni da confermare, escluse dalle query del sito.', type: 'text' }),
  ],
  orderings: [{ title: 'Ordine editoriale', name: 'editorialOrder', by: [{ field: 'order', direction: 'asc' }, { field: 'title', direction: 'asc' }] }],
});

export const schemaTypes = [accessibleImage, experience, education, home, profile, project];
