import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatPartialDate,
  formatPeriod,
  toDisplayImage,
  toProjectCard,
  projectChapterId,
} from '../src/presentation/portfolio.ts';

test('gli ID dei capitoli conservano gli URL già usati nei racconti e nei link editoriali', () => {
  assert.equal(projectChapterId(0), 'case-chapter-0');
  assert.equal(projectChapterId(1), 'case-chapter-1');
  assert.equal(projectChapterId(12), 'case-chapter-12');
});

test('le date mostrate conservano anni e mesi, senza aggiungere precisione', () => {
  assert.equal(formatPartialDate('2024'), '2024');
  assert.equal(formatPartialDate('2024-01'), 'gen 2024');
  assert.equal(formatPartialDate('2024-12'), 'dic 2024');
  assert.equal(formatPeriod({ isCurrent: true, startDate: '2024-03' }), 'mar 2024 — Oggi');
  assert.equal(
    formatPeriod({ isCurrent: false, startDate: '2022', endDate: '2024-02' }),
    '2022 — feb 2024',
  );
  assert.equal(formatPeriod({ isCurrent: false, startDate: '2018', endDate: '2018' }), '2018');
  assert.equal(formatPeriod({ isCurrent: false, startDate: '2022' }), '2022');
  assert.equal(formatPeriod({ isCurrent: false, endDate: '2022' }), 'Fino a 2022');
  assert.equal(formatPeriod({ isCurrent: true }), 'Oggi');
  assert.equal(formatPeriod({ isCurrent: false }), 'Periodo non indicato');
  assert.equal(
    formatPeriod({ isCurrent: true, startDate: '2020', periodLabel: 'Attività ricorrente' }),
    'Attività ricorrente',
  );
});

test('le props della scheda conservano solo i dati utili alla presentazione', () => {
  const project = {
    id: 'one',
    title: 'Un progetto',
    slug: 'un-progetto',
    summary: 'Riepilogo',
    featured: false,
    tags: [],
    stack: [],
    links: {},
    gallery: [],
  };
  assert.deepEqual(toProjectCard(project), {
    title: project.title,
    slug: project.slug,
    summary: project.summary,
    featured: false,
    tags: [],
    technologies: [],
  });
  const image = {
    url: 'https://media.example.test/image.png',
    alt: 'Una schermata',
    caption: 'Didascalia',
  };
  const card = toProjectCard({
    ...project,
    role: 'Sviluppo',
    year: '2026',
    stack: ['Astro'],
    gallery: [image],
  });
  assert.deepEqual(card.image, { src: image.url, alt: image.alt });
  assert.equal(card.role, 'Sviluppo');
  assert.equal(card.year, '2026');
  assert.deepEqual(card.technologies, ['Astro']);
  assert.equal('id' in card, false);
  assert.deepEqual(toDisplayImage(image), { src: image.url, alt: image.alt });
});

test('le schede mostrano tre tecnologie e conservano lo stack completo nel progetto', () => {
  const project = {
    id: 'one',
    title: 'Un progetto',
    slug: 'un-progetto',
    summary: 'Riepilogo',
    featured: false,
    tags: [],
    stack: ['Astro', 'TypeScript', 'Sanity', 'GROQ', 'React'],
    links: {},
    gallery: [],
  };
  const card = toProjectCard(project);
  assert.deepEqual(card.technologies, ['Astro', 'TypeScript', 'Sanity']);
  assert.deepEqual(project.stack, ['Astro', 'TypeScript', 'Sanity', 'GROQ', 'React']);
});
