export const siteSettings = {
  privacyEmail: 'privacy@example.test',
  legalUpdated: '9 dicembre 2026',
  privacy: {
    title: 'Informativa dal CMS',
    description: 'Descrizione modificabile nel CMS.',
    sections: [
      {
        id: 'dati',
        title: 'Dati e finalità',
        paragraphs: ['Testo editoriale controllato.'],
        links: [],
      },
    ],
  },
  licenses: {
    title: 'Crediti dal CMS',
    description: 'Crediti e licenze modificabili.',
    sections: [
      {
        id: 'licenze',
        title: 'Licenze complete',
        paragraphs: ['Il codice e i font hanno licenze distinte.'],
        links: [
          { label: 'MIT', href: '/licenses/bicksite-MIT.txt' },
          { label: 'Permanent Marker', href: '/fonts/permanentmarker-LICENSE.txt' },
          { label: 'Truculenta', href: '/fonts/truculenta-LICENSE.txt' },
          { label: 'Spline Sans Mono', href: '/fonts/splinesansmono-LICENSE.txt' },
        ],
      },
    ],
  },
};
