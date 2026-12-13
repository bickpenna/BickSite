import assert from 'node:assert/strict';
import test from 'node:test';
import { load } from 'cheerio';
import { sitemapXml } from '../src/presentation/indexing.ts';
import { publication } from '../src/config/publication.ts';
import { portfolioDemo } from '../src/content/fixtures/portfolio-demo.ts';
import { GET as robots } from '../src/pages/robots.txt.ts';
import { GET as sitemap } from '../src/pages/sitemap.xml.ts';

const site = new URL('https://bickpenna.com');

test('la sitemap serializza URL univoci per tutti i progetti e le pagine indicizzabili', () => {
  for (const projects of [[], portfolioDemo.projects]) {
    for (const ready of [true, false]) {
      const xml = load(sitemapXml(site, projects, publication.staticPaths, ready), { xml: true });
      const paths = publication.staticPaths.filter((path) => path !== 'privacy/' || ready);
      const expected = [...paths, ...projects.map((project) => `progetti/${project.slug}/`)];
      assert.deepEqual(
        xml('loc')
          .toArray()
          .map((element) => xml(element).text()),
        expected.map((path) => new URL(path, site).href),
      );
      assert.equal(xml('lastmod').length, 0);
    }
  }
});

test('gli endpoint generano robots e sitemap senza dati CMS o flag di anteprima', async () => {
  const response = robots({ site });
  assert.equal(
    await response.text(),
    'User-agent: *\nAllow: /\n\nSitemap: https://bickpenna.com/sitemap.xml\n',
  );
  assert.match(response.headers.get('Content-Type'), /text\/plain/);
  const xml = await sitemap({ site });
  assert.match(xml.headers.get('Content-Type'), /application\/xml/);
  assert.equal(
    await xml.text(),
    sitemapXml(
      site,
      [],
      publication.staticPaths.filter((path) => path !== 'licenze/'),
      false,
    ),
  );
});
