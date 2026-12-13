import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { portfolioSchemas } from './sanity/schemas';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.SANITY_STUDIO_DATASET;
if (!projectId || !dataset) {
  throw new Error(
    'Configurare SANITY_STUDIO_PROJECT_ID e SANITY_STUDIO_DATASET prima di avviare lo Studio.',
  );
}
const singletons = new Set(['portfolioProfile', 'portfolioResume', 'portfolioSiteSettings']);

export default defineConfig({
  name: 'bicksite',
  title: 'BickSite',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Contenuti')
          .items([
            S.listItem()
              .title('Profilo e homepage')
              .id('portfolioProfile')
              .child(S.document().schemaType('portfolioProfile').documentId('portfolioProfile')),
            S.listItem()
              .title('Curriculum')
              .id('portfolioResume')
              .child(S.document().schemaType('portfolioResume').documentId('portfolioResume')),
            S.documentTypeListItem('portfolioProject').title('Progetti'),
            S.documentTypeListItem('portfolioProjectCategory').title('Categorie e colori'),
            S.listItem()
              .title('Impostazioni del sito')
              .id('portfolioSiteSettings')
              .child(
                S.document()
                  .schemaType('portfolioSiteSettings')
                  .documentId('portfolioSiteSettings'),
              ),
          ]),
    }),
  ],
  schema: {
    types: portfolioSchemas,
    templates: (templates) => templates.filter((template) => !singletons.has(template.schemaType)),
  },
  document: {
    actions: (actions, context) =>
      singletons.has(context.schemaType)
        ? actions.filter(({ action }) => action !== 'duplicate' && action !== 'delete')
        : actions,
  },
});
