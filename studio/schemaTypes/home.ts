import { defineArrayMember, defineField, defineType } from 'sanity';

const text = (name: string, title: string) => defineField({ name, title, type: 'string', validation: (rule) => rule.required() });
const paragraph = (name: string, title: string) => defineField({ name, title, type: 'text', rows: 3, validation: (rule) => rule.required() });

export const home = defineType({
  name: 'home', title: 'Homepage', type: 'document',
  fields: [
    defineField({
      name: 'displayName', title: 'Nome pubblico', type: 'string',
      description: 'Il nome mostrato nell’intestazione, nel fondo pagina e nell’illustrazione. Per riprenderlo negli altri testi usa {nome}, per esempio «Piacere, {nome}.». Se assente, i documenti precedenti usano il titolo della pagina.',
      validation: (rule) => rule.custom((value, context) => {
        if (value == null) {
          const title = context.document?.title;
          return typeof title === 'string' && title.includes('{nome}') ? 'Compilare Nome pubblico per usare {nome} nel titolo.' : true;
        }
        return value.trim().length > 0 && !value.includes('{nome}') ? true : 'Scrivere un nome non vuoto, senza il segnaposto {nome}.';
      }),
    }),
    defineField({ ...text('title', 'Titolo della pagina (SEO)'), description: 'Può contenere {nome}, per esempio «{nome} | Percorso e progetti», oppure essere un titolo indipendente.' }),
    defineField({ ...paragraph('description', 'Presentazione breve e descrizione SEO'), description: 'Puoi usare {nome} per richiamare il Nome pubblico senza riscriverlo.' }),
    defineField({
      name: 'heroImage', title: 'Immagine iniziale', type: 'accessibleImage',
      description: 'Scegli o carica l’immagine da mostrare accanto alla presentazione. Non ci sono immagini predefinite. Compila il testo alternativo; puoi usare {nome}.',
      options: { accept: 'image/jpeg,image/png,image/webp,image/avif,image/gif,image/tiff', hotspot: false },
    }),
    defineField({
      name: 'presentation', title: 'Contenuti della homepage', type: 'object',
      description: 'Compilare tutte le sezioni per attivare la homepage completa. Tutti questi testi sono modificabili e possono contenere {nome}. L’email si modifica in Profilo e CV. Il salvataggio della bozza non pubblica il sito.',
      fields: [
        text('eyebrow', 'Sopratitolo iniziale'),
        text('headline', 'Titolo iniziale: prima riga'),
        text('highlight', 'Titolo iniziale: riga evidenziata'),
        text('annotation', 'Appunto sotto al titolo'),
        text('primaryLabel', 'Pulsante per i progetti'),
        text('secondaryLabel', 'Pulsante per la presentazione'),
        defineField({ name: 'navigation', title: 'Etichette di navigazione', type: 'object', validation: (rule) => rule.required(), fields: [text('projects', 'Progetti'), text('about', 'Chi sono'), text('contact', 'Contatto')] }),
        defineField({ name: 'visualNotes', title: 'Appunti nell’illustrazione', type: 'array', of: [defineArrayMember({ type: 'string', validation: (rule) => rule.required() })] }),
        defineField({
          name: 'projects', title: 'Sezione progetti', type: 'object', validation: (rule) => rule.required(),
          fields: [text('eyebrow', 'Sopratitolo'), text('title', 'Titolo'), paragraph('introduction', 'Introduzione'), text('emptyTitle', 'Titolo senza progetti pubblicati'), paragraph('emptyDescription', 'Descrizione senza progetti pubblicati'), text('detailLabel', 'Etichetta per aprire il racconto del progetto')],
        }),
        defineField({ name: 'about', title: 'Sezione chi sono', type: 'object', validation: (rule) => rule.required(), fields: [text('eyebrow', 'Sopratitolo'), text('title', 'Titolo'), paragraph('description', 'Presentazione')] }),
        defineField({ name: 'approach', title: 'Appunti sul percorso', type: 'array', of: [defineArrayMember({ type: 'object', name: 'approachNote', title: 'Appunto', fields: [text('title', 'Titolo'), paragraph('description', 'Descrizione')], preview: { select: { title: 'title' } } })] }),
        defineField({ name: 'contact', title: 'Sezione contatto', type: 'object', validation: (rule) => rule.required(), fields: [text('eyebrow', 'Sopratitolo'), text('title', 'Titolo'), paragraph('description', 'Descrizione'), text('buttonLabel', 'Etichetta del pulsante email')] }),
        defineField({ name: 'footer', title: 'Fondo pagina', type: 'object', validation: (rule) => rule.required(), fields: [paragraph('description', 'Descrizione'), text('backToTop', 'Link per tornare all’inizio')] }),
      ],
    }),
    defineField({ name: 'featuredProjects', title: 'Progetti in evidenza', description: 'L’ordine dei riferimenti è l’ordine nella homepage. I progetti ancora in bozza non compaiono nel sito pubblico.', type: 'array', of: [defineArrayMember({ type: 'reference', to: [{ type: 'project' }], weak: true })], validation: (rule) => rule.unique() }),
  ],
});
