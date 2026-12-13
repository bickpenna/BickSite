import type { PortfolioData } from '../../domain/models.ts';

/** Synthetic content for the explicitly enabled development preview only. */
export const portfolioDemo: PortfolioData = {
  profile: {
    firstName: 'Andrea',
    lastName: 'Esempio',
    nickname: 'profilo-demo',
    headline: 'Sviluppatore web',
    shortBio:
      'Mi piace trasformare problemi concreti in interfacce semplici. Parto dalle domande, metto in ordine le idee e costruisco un pezzo alla volta.',
    fullBio: [
      'Per me sviluppare significa dare una forma chiara alle cose: un sito facile da aggiornare, uno strumento che fa risparmiare un passaggio, una pagina che si legge bene anche dal telefono.',
      'In questo curriculum dimostrativo convivono sviluppo web, studio e volontariato: esperienze diverse che aiutano a guardare un progetto da più punti di vista.',
    ],
    location: { city: 'Città di esempio', country: 'Italia' },
    contacts: {
      email: { value: 'demo@example.com', isPublic: true },
      phone: { value: '+39 000 0000000', isPublic: false },
    },
    socials: [],
  },
  resume: {
    work: [
      {
        role: 'Sviluppatore web',
        organization: 'Studio di esempio',
        employmentType: 'Collaborazione',
        location: 'Da remoto',
        startDate: '2024-03',
        isCurrent: true,
        summary:
          'Dalle prime bozze all’interfaccia: siti leggeri e contenuti che le persone possono gestire in autonomia.',
        highlights: [
          'Componenti riutilizzabili e interfacce responsive.',
          'Integrazione di un CMS per il lavoro editoriale.',
          'Attenzione a navigazione da tastiera e chiarezza dei contenuti.',
        ],
      },
      {
        role: 'Collaboratore allo sviluppo frontend',
        organization: 'Laboratorio dimostrativo',
        startDate: '2022',
        endDate: '2024-02',
        isCurrent: false,
        summary:
          'Prototipi e piccoli strumenti web per mettere alla prova le idee e imparare dal loro utilizzo.',
        highlights: [
          'Traduzione dei prototipi in pagine accessibili.',
          'Confronto con il team su contenuti e flussi.',
        ],
      },
    ],
    volunteer: [
      {
        role: 'Volontario per i progetti digitali',
        organization: 'Associazione di esempio',
        isCurrent: false,
        periodLabel: 'Dal 2021 · attività periodica',
        summary: 'Supporto alla comunicazione e agli strumenti digitali di un’associazione locale.',
        highlights: ['Organizzazione dei contenuti e delle informazioni per i volontari.'],
      },
    ],
    education: [
      {
        institution: 'Università di esempio',
        department: 'Dipartimento di informatica',
        degree: 'Laurea triennale',
        fieldOfStudy: 'Informatica',
        startDate: '2019',
        endDate: '2022',
        isCurrent: false,
        notes: 'Ingegneria del software, basi di dati e progettazione delle interfacce.',
      },
    ],
    skillGroups: [
      {
        category: 'Linguaggi',
        items: [
          { name: 'TypeScript', featured: true },
          { name: 'JavaScript' },
          { name: 'HTML' },
          { name: 'CSS' },
        ],
      },
      {
        category: 'Frontend & CMS',
        items: [
          { name: 'Astro', featured: true },
          { name: 'Sanity' },
          { name: 'React' },
          { name: 'Accessibilità' },
        ],
      },
      {
        category: 'Backend & Database',
        items: [{ name: 'Node.js' }, { name: 'SQL' }, { name: 'PostgreSQL' }],
      },
      {
        category: 'Sistemi & DevOps',
        items: [{ name: 'Git' }, { name: 'GitHub Actions' }, { name: 'Docker' }, { name: 'Linux' }],
      },
    ],
    languages: [
      { language: 'Italiano', fluency: 'Madrelingua' },
      { language: 'Inglese', fluency: 'B2' },
    ],
    licenses: [
      { title: 'Patente B' },
      {
        title: 'Certificazione dimostrativa',
        issuer: 'Ente di esempio',
        year: '2024',
        notes: 'Voce inserita per mostrare la struttura delle certificazioni.',
      },
    ],
  },
  projects: [
    {
      category: { id: 'lavori', title: 'Lavori', color: '#1d4ed8' },
      id: 'demo-bottega',
      title: 'Bottega di quartiere',
      slug: 'bottega-di-quartiere',
      year: '2026',
      featured: true,
      summary:
        'Un piccolo laboratorio, una storia da raccontare. Un sito essenziale per farsi conoscere e trovare le informazioni al primo colpo.',
      description: [
        'Un progetto dimostrativo dedicato a una bottega immaginaria: presentare il lavoro, i servizi e i modi per entrare in contatto con un linguaggio semplice.',
        'La struttura accompagna dalle informazioni essenziali agli approfondimenti. I contenuti sono organizzati per essere aggiornati senza intervenire sul codice.',
        'Il punto di partenza è la lettura da telefono: una gerarchia chiara, testi curati e un percorso breve verso le informazioni utili. Prova i collegamenti: [curriculum](/cv/), [inizio del progetto](#project-title) e [GitHub](https://github.com/).',
      ],
      role: 'Progettazione e sviluppo',
      tags: ['Siti vetrina'],
      stack: ['Astro', 'TypeScript', 'CSS'],
      links: {},
      gallery: [],
    },
    {
      category: { id: 'pro-bono', title: 'Pro bono', color: '#15803d' },
      id: 'demo-spazio',
      title: 'Spazio comune',
      slug: 'spazio-comune',
      year: '2026',
      featured: true,
      summary:
        'Notizie, iniziative e persone di un’associazione. Uno spazio ordinato che può crescere insieme alle attività.',
      description: [
        'Un portale dimostrativo per un’associazione immaginaria, pensato per dare ordine alle notizie e rendere visibili le iniziative.',
        'Il CMS permette di pubblicare articoli ed eventi con una struttura coerente. L’interfaccia mette al centro la leggibilità e la possibilità di orientarsi.',
        'Il lavoro sui contenuti precede quello sulle pagine: cosa serve sapere, dove cercarlo e come mantenerlo aggiornato.',
      ],
      role: 'Architettura dei contenuti e sviluppo',
      tags: ['Associazioni'],
      stack: ['Astro', 'Sanity', 'TypeScript'],
      links: {},
      gallery: [],
    },
    {
      category: { id: 'progetti-universitari', title: 'Progetti universitari', color: '#dc2626' },
      id: 'demo-passi',
      title: 'Piccoli passi',
      slug: 'piccoli-passi',
      year: '2025',
      featured: false,
      summary:
        'Uno strumento leggero per tenere insieme attività e priorità. Meno cose da gestire, più spazio per quelle importanti.',
      description: [
        'Una web app dimostrativa per organizzare le attività senza aggiungere complessità.',
        'Le interazioni si concentrano sulle operazioni frequenti: annotare, riordinare e ritrovare un’attività. I componenti condividono regole visive e di comportamento.',
        'Il progetto esplora il rapporto tra feedback immediato e interfacce prevedibili, con particolare attenzione all’utilizzo da tastiera.',
      ],
      role: 'Interfaccia e sviluppo frontend',
      tags: ['Web app'],
      stack: ['TypeScript', 'React', 'CSS'],
      links: {},
      gallery: [],
    },
    {
      category: { id: 'personali', title: 'Progetti personali', color: '#111827' },
      id: 'demo-diario',
      title: 'Diario di progetto',
      slug: 'diario-di-progetto',
      year: '2025',
      featured: false,
      summary:
        'Un archivio per raccogliere note, decisioni e materiali. Per ricordare anche il percorso, oltre al risultato.',
      description: [
        'Un esperimento dimostrativo nato per raccogliere gli appunti di un progetto in un solo posto.',
        'Un modello dati esplicito separa i contenuti dal modo in cui vengono mostrati. L’archivio rimane consultabile anche con pochi elementi.',
        'Il risultato è una base semplice da estendere, senza introdurre funzioni che non servono ancora.',
      ],
      role: 'Modellazione dei dati e sviluppo',
      tags: ['Web app', 'Esperimenti'],
      stack: ['Astro', 'TypeScript'],
      links: {},
      gallery: [],
    },
  ],
};
