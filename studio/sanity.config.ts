import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemaTypes';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.SANITY_STUDIO_DATASET;
if (!projectId || !dataset) {
  throw new Error('Configurare SANITY_STUDIO_PROJECT_ID e SANITY_STUDIO_DATASET prima di avviare lo Studio.');
}
const singletons = new Set(['home', 'profile', 'portfolioProfile', 'portfolioResume']);

export default defineConfig({
  name: 'bicksite',
  title: 'BickSite',
  projectId,
  dataset,
  plugins: [structureTool({
    structure: (S) => S.list().title('Contenuti').items([
      S.listItem().title('Homepage').id('home').child(S.document().schemaType('home').documentId('home')),
      S.listItem().title('Profilo e CV').id('profile').child(S.document().schemaType('profile').documentId('profile')),
      S.documentTypeListItem('project').title('Progetti'),
      S.divider(),
      S.listItem().title('Dominio portfolio · fase 1').id('portfolio').child(S.list().title('Nuovo dominio').items([
        S.listItem().title('Profilo').id('portfolioProfile').child(S.document().schemaType('portfolioProfile').documentId('portfolioProfile')),
        S.listItem().title('Curriculum').id('portfolioResume').child(S.document().schemaType('portfolioResume').documentId('portfolioResume')),
        S.documentTypeListItem('portfolioProject').title('Progetti'),
      ])),
    ]),
  })],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter((template) => !singletons.has(template.schemaType)),
  },
  document: {
    actions: (actions, context) => singletons.has(context.schemaType)
      ? actions.filter(({ action }) => action !== 'duplicate' && action !== 'delete')
      : actions,
  },
});
