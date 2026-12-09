export const publication = {
  updated: '9 dicembre 2026',
  privacyEmail: 'mariobick00@gmail.com',
  socials: [
    { label: 'Instagram · @bickpenna', href: 'https://www.instagram.com/bickpenna/' },
    { label: 'GitHub · bickpenna', href: 'https://github.com/bickpenna' },
  ],
  staticPaths: ['', 'progetti/', 'cv/', 'privacy/', 'licenze/'],
  socialImage: 'social-preview.png',
  socialImageAlt: 'bickpenna — sviluppo web, progetti e appunti del mio percorso',
  notFound: {
    title: 'Questo appunto non c’è.',
    description: 'La pagina che cerchi non esiste o è stata spostata. Puoi ripartire dalla home o esplorare i progetti.',
    home: 'Torna alla home', projects: 'Esplora i progetti',
  },
  privacy: {
    title: 'Privacy e cookie',
    description: 'Come funziona questo portfolio e quali dati possono essere trattati durante la navigazione.',
    draft: 'Informativa in bozza: il recapito per le richieste sulla privacy è ancora da definire prima della pubblicazione.',
    sections: [
      {
        id: 'titolare', title: 'Chi gestisce il sito',
        paragraphs: ['Il portfolio bickpenna.com è gestito da Mario Penna e presenta il suo percorso e i suoi progetti. Questa informativa riguarda la consultazione del sito pubblico.'],
        links: [],
      },
      {
        id: 'navigazione', title: 'Dati di navigazione e finalità',
        paragraphs: [
          'Il sito non richiede registrazione e non contiene moduli, newsletter, pubblicità o strumenti di analisi delle visite. Non vengono creati profili dei visitatori né adottate decisioni automatizzate.',
          'Per consegnare le pagine e proteggerne il funzionamento, l’infrastruttura riceve dati tecnici come indirizzo IP, risorsa richiesta e informazioni inviate dal browser. GitHub dichiara di registrare gli indirizzi IP dei visitatori di GitHub Pages per finalità di sicurezza.',
          'Le finalità tecniche sono rendere disponibili i contenuti, prevenire abusi e mantenere il servizio sicuro. La base giuridica è il legittimo interesse al funzionamento e alla sicurezza del sito, ai sensi dell’art. 6, par. 1, lett. f) del GDPR. I dati tecnici necessari sono trasmessi automaticamente; impedirne l’invio può rendere impossibile la navigazione.',
        ],
        links: [{ label: 'Dati trattati da GitHub Pages', href: 'https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages' }],
      },
      {
        id: 'servizi', title: 'Hosting, immagini e servizi esterni',
        paragraphs: [
          'Le pagine sono ospitate su GitHub Pages. Le immagini dei progetti sono caricate dal CDN di Sanity (cdn.sanity.io): quando il browser le richiede, anche quel servizio riceve i dati tecnici della connessione. I font sono serviti dal sito, senza chiamate a Google Fonts.',
          'I testi gestiti con Sanity vengono incorporati nelle pagine prima della pubblicazione: la consultazione delle pagine non richiede l’accesso allo Studio editoriale. I collegamenti esterni aprono siti soggetti alle rispettive informative.',
          'GitHub e Sanity possono trattare dati attraverso infrastrutture e società situate anche fuori dallo Spazio economico europeo. Le loro informative descrivono destinatari, garanzie per i trasferimenti internazionali, tra cui decisioni di adeguatezza o clausole contrattuali standard ove applicabili, e modalità per ottenere ulteriori informazioni.',
        ],
        links: [
          { label: 'Informativa GitHub', href: 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement' },
          { label: 'Informativa Sanity', href: 'https://www.sanity.io/legal/privacy' },
        ],
      },
      {
        id: 'cookie', title: 'Cookie e memoria del browser',
        paragraphs: [
          'Il codice del portfolio non imposta cookie e non usa localStorage o sessionStorage. Non include pixel, incorporamenti social o altri strumenti di tracciamento. Il visualizzatore immagini conserva lo stato solo in memoria mentre la pagina è aperta.',
          'Per questa configurazione non è previsto un banner di consenso. Se saranno aggiunti servizi che richiedono consenso, questa pagina e le relative scelte verranno aggiornate prima della loro attivazione.',
        ],
        links: [{ label: 'Indicazioni del Garante sui cookie', href: 'https://www.garanteprivacy.it/faq/cookie' }],
      },
      {
        id: 'messaggi', title: 'Se mi scrivi',
        paragraphs: [
          'Se usi il recapito email pubblicato, il tuo indirizzo e le informazioni contenute nel messaggio vengono utilizzati per risponderti e gestire la tua richiesta. Il conferimento è facoltativo, ma senza i dati necessari potrebbe non essere possibile dare seguito alla richiesta.',
          'La base giuridica è il legittimo interesse a gestire la corrispondenza (art. 6, par. 1, lett. f del GDPR), oppure l’esecuzione di misure precontrattuali richieste da te quando applicabile (lett. b). Per le richieste di esercizio dei diritti, il trattamento è necessario ad adempiere agli obblighi di legge (lett. c). I messaggi vengono conservati per il tempo necessario alla gestione della richiesta e agli eventuali obblighi di conservazione o tutela dei diritti.',
          'La casella usa Gmail: Google tratta i messaggi e i relativi dati tecnici secondo le condizioni del servizio e la propria informativa, che descrive anche i trasferimenti internazionali e le relative garanzie. Aprire questa pagina non contatta Gmail; il collegamento email avvia il programma di posta che scegli di utilizzare.',
        ],
        links: [{ label: 'Informativa Google', href: 'https://policies.google.com/privacy?hl=it' }],
      },
      {
        id: 'conservazione', title: 'Conservazione',
        paragraphs: [
          'Il gestore non mantiene un proprio archivio delle visite. I dati tecnici trattati dall’infrastruttura sono conservati secondo i criteri dei fornitori, per il tempo necessario al funzionamento, alla sicurezza e agli obblighi applicabili. Non viene promesso un termine di cancellazione dei log che il gestore non controlla; i criteri aggiornati sono descritti nelle informative GitHub e Sanity collegate sopra.',
        ], links: [],
      },
      {
        id: 'diritti', title: 'I tuoi diritti',
        paragraphs: [
          'Nei casi previsti dagli articoli 15–22 del GDPR puoi chiedere accesso, rettifica, cancellazione e limitazione del trattamento, opporti al trattamento basato sul legittimo interesse e richiedere la portabilità quando applicabile. Per i trattamenti svolti autonomamente dai fornitori puoi usare anche i contatti indicati nelle loro informative.',
          'Puoi presentare un reclamo al Garante per la protezione dei dati personali. Questa pagina viene aggiornata quando cambiano i servizi o le modalità di trattamento.',
        ],
        links: [{ label: 'Esercitare i diritti e presentare un reclamo', href: 'https://www.garanteprivacy.it/home/diritti' }],
      },
    ],
  },
  licenses: {
    title: 'Licenze e crediti',
    description: 'Le condizioni di riuso del codice e i crediti per font, contenuti e strumenti di questo sito.',
    sections: [
      {
        id: 'codice', title: 'Codice del sito · MIT',
        paragraphs: [
          'Il codice originale di BickSite è distribuito con licenza MIT: puoi usarlo, modificarlo e ridistribuirlo, anche per progetti commerciali, mantenendo l’avviso di copyright e il testo della licenza. Il software è fornito senza garanzie, nei termini della licenza.',
          'La licenza del codice non si estende automaticamente a testi del portfolio, curriculum, fotografie, schermate, nomi, marchi e materiali di terzi.',
        ],
        links: [
          { label: 'Leggi la licenza MIT completa', href: '/licenses/bicksite-MIT.txt' },
          { label: 'Repository BickSite', href: 'https://github.com/bickpenna/BickSite' },
        ],
      },
      {
        id: 'contenuti', title: 'Testi, immagini e progetti',
        paragraphs: [
          'Salvo diversa indicazione, i diritti sui testi originali del portfolio e sul curriculum sono riservati a Mario Penna. Per ripubblicarli o riutilizzarli occorre l’autorizzazione del titolare, fatti salvi gli usi consentiti dalla legge.',
          'I progetti sono presentati per documentare il lavoro svolto. Le schermate di assoe.it e del relativo Studio mostrano il progetto dell’Associazione Assoe. Marchi, loghi, fotografie e contenuti riconoscibili al loro interno appartengono ai rispettivi titolari: la loro presenza nel caso studio non concede una licenza di riuso e non implica un’approvazione di questo portfolio.',
        ], links: [{ label: 'Progetto Assoe', href: 'https://assoe.it/' }],
      },
      {
        id: 'font', title: 'Caratteri tipografici',
        paragraphs: ['Permanent Marker di Font Diner è distribuito con Apache License 2.0. Truculenta degli autori del progetto Truculenta e Spline Sans Mono degli autori del progetto Spline Sans Mono sono distribuiti con SIL Open Font License 1.1. I file sono serviti localmente e le licenze complete restano disponibili qui:'],
        links: [
          { label: 'Permanent Marker · Apache 2.0', href: '/fonts/permanentmarker-LICENSE.txt' },
          { label: 'Truculenta · SIL OFL 1.1', href: '/fonts/truculenta-LICENSE.txt' },
          { label: 'Spline Sans Mono · SIL OFL 1.1', href: '/fonts/splinesansmono-LICENSE.txt' },
        ],
      },
      {
        id: 'strumenti', title: 'Strumenti e dipendenze',
        paragraphs: ['Il sito è realizzato con Astro e TypeScript, con contenuti gestiti tramite Sanity. Astro e il client Sanity sono distribuiti con licenza MIT; TypeScript con Apache License 2.0. Le dipendenze mantengono le proprie licenze e i relativi avvisi. La licenza MIT di BickSite riguarda soltanto il suo codice originale.'],
        links: [
          { label: 'Astro', href: 'https://github.com/withastro/astro/blob/main/LICENSE' },
          { label: 'TypeScript', href: 'https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt' },
          { label: 'Sanity Client', href: 'https://github.com/sanity-io/client/blob/main/LICENSE' },
        ],
      },
    ],
  },
} as const;
