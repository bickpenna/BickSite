import assert from 'node:assert/strict';
import test from 'node:test';
import config from '../astro.config.mjs';

const integration = config.integrations.find((item) => item.name === 'portfolio-development-pages');

test('il dettaglio legge il contenuto corrente in sviluppo senza cambiare le altre route', () => {
  integration.hooks['astro:config:setup']({ command: 'dev' });
  const project = { component: '/src/pages/progetti/[slug].astro', prerender: true };
  const resume = { component: '/src/pages/cv.astro', prerender: true };
  integration.hooks['astro:route:setup']({ route: project });
  integration.hooks['astro:route:setup']({ route: resume });
  assert.equal(project.prerender, false);
  assert.equal(resume.prerender, true);
});

test('la build mantiene i dettagli statici e i percorsi generati dai progetti pubblicati', () => {
  integration.hooks['astro:config:setup']({ command: 'build' });
  const project = { component: '/src/pages/progetti/[slug].astro', prerender: true };
  integration.hooks['astro:route:setup']({ route: project });
  assert.equal(project.prerender, true);
});
