// Dati controllati per test e anteprima: nessun progetto reale o contenuto da pubblicare.
export const projectsFixture = [
  {
    title: 'Un taccuino di prova', slug: 'taccuino-di-prova', order: 1,
    summary: 'Progetto di prova per esplorare la scheda, il racconto e la navigazione del portfolio.',
    role: 'Esempio · Sviluppo', technologies: ['Astro', 'CSS'],
    body: 'Il contesto\nUn esempio controllato per verificare la struttura della pagina. Non descrive un lavoro reale.\n\nLe scelte\nUna scheda condivisa, percorsi leggibili e contenuti gestiti dal provider.\n\nIl risultato\nUno spazio per il racconto, senza numeri o risultati attribuiti a un progetto reale.',
  },
  {
    title: 'Appunti di interfaccia', slug: 'appunti-di-interfaccia', order: 2,
    summary: 'Dati di prova per una seconda scheda con ruolo e tecnologie differenti.',
    role: 'Esempio · Interfaccia', technologies: ['HTML', 'CSS', 'JavaScript'],
    body: 'Un secondo racconto di prova.\n\nQuesto testo serve a verificare paragrafi e impaginazione del dettaglio.',
  },
  {
    title: 'Una scheda essenziale', slug: 'scheda-essenziale', order: 3,
    summary: 'Esempio senza ruolo, tecnologie o racconto: compaiono solo i dati disponibili.',
  },
];
