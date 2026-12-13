import { defineConfig } from 'astro/config';

/** @returns {import('astro').AstroIntegration} */
function portfolioDevelopmentPages() {
  let development = false;
  return {
    name: 'portfolio-development-pages',
    hooks: {
      'astro:config:setup': ({ command }) => {
        development = command === 'dev';
      },
      'astro:route:setup': ({ route }) => {
        if (development && route.component.endsWith('/progetti/[slug].astro'))
          route.prerender = false;
      },
    },
  };
}

export default defineConfig({
  site: 'https://bickpenna.com',
  base: '/',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [portfolioDevelopmentPages()],
});
