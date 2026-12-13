# Dominio portfolio e adapter

Tutte le pagine usano `PortfolioRepository` per leggere profilo, curriculum, progetti e impostazioni. Il dominio non dipende da Astro, Sanity, variabili d'ambiente o rete. Questa guida descrive l'implementazione attuale; le istruzioni editoriali sono in [gestione-contenuti.md](gestione-contenuti.md).

## Responsabilità

| Percorso | Responsabilità |
| --- | --- |
| `src/domain/models.ts`, `repository.ts` | Modelli e contratto asincrono |
| `src/domain/validation.ts` | Regole pure per testi, date, periodi, URL e slug |
| `src/domain/normalize.ts`, `site-settings.ts` | Validazione e selezione dei campi di dominio |
| `src/adapters/sanity/` | Query GROQ, mapping e client iniettato |
| `src/adapters/in-memory/` | Dati offline validati e restituiti come copie indipendenti |
| `src/content/portfolio-repository.ts` | Sorgente, client e modalità di anteprima |
| `src/presentation/` | Trasformazioni per la UI, date, ID e collegamenti |
| `src/components/`, `src/pages/` | Rendering condiviso e composizione delle route |
| `studio/sanity/schemas/` | Schemi editoriali e validatori condivisi |
| `tests/domain/`, `tsconfig.domain.json` | Test del dominio e controllo TypeScript dedicato |

## Contratto del repository

`getSiteSettings()`, `getProfile()` e `getResume()` restituiscono il documento oppure `null`. `getProjects()` restituisce un elenco, anche vuoto, nell'ordine editoriale. `getProject(slug)` restituisce il progetto oppure `null`. `ContentAdapter` è un alias dello stesso contratto.

Dati malformati generano `TypeError`; gli errori di trasporto vengono propagati. Un errore Sanity non attiva fixture o dati di ripiego. I modelli normalizzati non espongono `_id`, `_rev`, `_type`, `_key`, `_ref` o riferimenti irrisolti.

Ogni progetto ha un `id` stabile distinto da `_id` e dallo slug modificabile. L'elenco rifiuta ID o slug duplicati. La ricerca di un dettaglio valida lo slug e usa parametri GROQ, legge fino a due corrispondenze e rifiuta risultati ambigui o incoerenti. L'ordine dell'archivio viene dalla query: `order`, poi titolo e ID. Le categorie non modificano l'ordinamento.

### Normalizzazione

- I testi obbligatori sono stringhe non vuote, ripulite dagli spazi ai bordi. Quelli opzionali assenti o vuoti vengono omessi.
- Gli array mancanti o `null` diventano vuoti; gli elementi malformati fanno fallire la normalizzazione. `description` resta assente quando non fornita e conserva `[]` quando esplicitamente vuota.
- Le date accettano `YYYY` o `YYYY-MM`, dal 0001 al 9999, con mesi da 01 a 12. Il confronto dei periodi usa la precisione comune: `2024-12 → 2024` è ammesso, `2025 → 2024` no.
- `isCurrent` è esplicito, non dedotto dall'assenza di `endDate`, e non può coesistere con una data finale. Entrambe le date possono mancare; `periodLabel` sovrascrive facoltativamente il periodo visualizzato.
- Anni di progetti e certificazioni accettano solo `YYYY`. I booleani non accettano coercizioni da stringhe o numeri.
- `isCurrent`, `featured` del progetto e `isPublic` mancanti diventano `false`; `featured` opzionale di social e competenze resta assente.
- `tags` e `stack` sono elenchi distinti. `links` e `gallery` sono sempre presenti. Il confronto prima/dopo viene omesso se non contiene immagini disponibili.

### Immagini, categorie e informative

`PortfolioImage` contiene `url`, `alt` e l'eventuale `caption`. Il mapper dereferenzia gli asset Sanity e omette quelli mancanti, eliminati o irrisolti. Un asset con URL presente deve avere URL valido e testo alternativo non vuoto. Le pagine non interpretano riferimenti CMS.

`toDisplayImage` produce attualmente solo `src` e `alt`: `ContentImage` accetta anche `srcSet`, larghezza e altezza, ma questi campi non vengono popolati. Il ridimensionamento CSS e il caricamento differito sono presenti; la generazione di varianti responsive rimane da implementare.

`Project.category` è un oggetto puro con ID dallo slug, titolo e colore esadecimale a sei cifre. Il colore viene validato prima dell'uso come variabile CSS. Una categoria assente o non risolta viene omessa, senza deduzioni dai tag.

`SiteSettings` contiene favicon, email privacy, data editoriale e due pagine informative con sezioni ordinate di testo semplice e collegamenti. La favicon ammette PNG o SVG con URL su un host immagini autorizzato; il fallback locale è `public/favicon.svg`. Lo Studio controlla anche proporzioni quadrate e dimensione minima di 64px per PNG.

Le informative non hanno contenuti editoriali di ripiego nel codice. Se incomplete mostrano uno stato di preparazione, hanno `noindex` e sono escluse dalla sitemap; `check:build` blocca il rilascio. Gli URL informativi ammettono gli host HTTPS espliciti in `site-settings.ts` e i quattro percorsi di licenza effettivamente serviti. Gli ID delle sezioni e dei relativi titoli non possono duplicarsi o collidere con quelli riservati dal layout.

## Composizione e sicurezza

`createPortfolioRepository` riceve un ambiente tipizzato e una factory del client iniettabile. `portfolioPreview` calcola la modalità; `getPortfolioRepository` usa l'ambiente Astro.

| Modalità | Comportamento |
| --- | --- |
| `PORTFOLIO_SOURCE=local` | `InMemoryAdapter` con dati vuoti |
| `PORTFOLIO_DEMO=true` in sviluppo | Fixture sintetiche esplicite tramite `InMemoryAdapter` |
| `PORTFOLIO_SOURCE=sanity` | Client Sanity con prospettiva `published` |
| Sorgente Sanity e `PORTFOLIO_PREVIEW_DRAFTS=true` in sviluppo | Prospettiva `drafts`, token Viewer obbligatorio |
| Build | Demo e bozze disabilitate; la sorgente resta quella configurata |

`InMemoryAdapter` accetta `PortfolioData`, valida e copia l'ingresso e restituisce nuove copie a ogni chiamata. Il client iniettato in `SanityAdapter` implementa soltanto `fetch(query, params?): Promise<unknown>`. La policy viene copiata alla creazione dell'adapter.

Gli host ammessi sono esatti, in minuscolo e senza schema; non abilitano sottodomini automaticamente. Il dominio e `InMemoryAdapter` hanno allowlist predefinite vuote. Il solo adapter Sanity predefinisce `cdn.sanity.io` per le immagini. La composizione ricava gli host dei link da `PORTFOLIO_LINK_HOSTS`.

Gli URL esterni richiedono HTTPS, senza credenziali o porte personalizzate. I contatti mantengono valore e `isPublic`: il flag governa la visualizzazione, non l'accesso al dataset pubblico. Token e scelta della prospettiva rimangono nel modulo server; non serializzare indiscriminatamente il profilo nei componenti client.

I paragrafi dei progetti possono contenere link Markdown inline. `InlineLinks` rende testo escaped e `SiteLink`; il parser non interpreta HTML e non usa `set:html`. Destinazioni non autorizzate rimangono testo inerte. Sintassi e convenzioni sono in [collegamenti.md](collegamenti.md).

## Rendering e interazioni

Homepage e archivio condividono `ProjectList` e `ProjectCard`. La home mostra al massimo tre progetti `featured`, nell'ordine del repository; `HOME_PROJECT_LIMIT` è condiviso con la validazione Studio. L'archivio conserva tutti i progetti. Ogni card ha un unico collegamento esteso alla superficie e una copertina senza link annidati.

`Project.story` contiene sezioni ordinate con titolo, paragrafi e immagini. `ProjectStory` inserisce le immagini dopo il paragrafo introduttivo; desktop alterna figure a tutta larghezza e testo intorno alle immagini, mobile mantiene una colonna. Il confronto segue il primo capitolo. Senza racconto la pagina usa descrizione semplice, confronto e galleria disponibili.

`ProjectIndex` genera un solo pannello nativo `details/summary`, inizialmente chiuso, da almeno due destinazioni. Con un racconto segue primo capitolo, confronto se presente e capitoli successivi. Gli ID `case-chapter-N` sono condivisi con `ProjectStory` tramite `projectChapterId`.

`ContentImage` e `PortfolioFigure` condividono immagini e apertura del visualizzatore nei dettagli. `ImageViewer` usa un dialogo nativo con zoom, chiusura tramite pulsante/Esc/sfondo e recupero di scroll e focus. Senza JavaScript il collegamento apre l'immagine normalmente. L'immagine della homepage è statica, non apre il visualizzatore ed è visibile soltanto sopra 60rem.

Il CV condivide `ResumeTimeline`, `ResumeEducation`, `ResumeLicenses` e `ResumeSidebar` fra schermo e `ResumeDocument`, il documento A4 dedicato. Il caricamento dei dati è unico; stampa e pagina rispettano lo stesso ordine editoriale e la visibilità dei recapiti. `resume-print.css` gestisce impaginazione, voci lunghe e salti pagina.

I token di colore, tipografia e spaziatura sono in `global.css` e `portfolio.css`. Il passo dei quadretti è `--paper-step`; `paper-grid` allinea le baseline e aggiorna la misura con resize, font, immagini e apertura degli indici. Schede con fondo proprio e documento di stampa sono esclusi. Le introduzioni usano `--space-page-start`, ridotto di un quadretto rispetto allo spazio prima del footer; il dettaglio progetto usa `--space-page` a entrambi gli estremi.

## Studio e compatibilità

Lo Studio espone Profilo e homepage, Curriculum, Progetti, Categorie e colori e Impostazioni del sito. I singleton sono `portfolioProfile`, `portfolioResume` e `portfolioSiteSettings`, con ID fissi. Gli oggetti riusabili hanno prefisso `portfolio`. Le regole di testi, date, periodi, slug, colori e informative riusano funzioni pure del dominio.

I documenti dei vecchi tipi possono restare nel dataset ma non sono letti dalle pagine né esposti nello Studio corrente. Non esiste una conversione automatica. Modificare schemi, pubblicare documenti e distribuire il sito sono operazioni distinte: vedere [pubblicazione.md](pubblicazione.md).

## Strategia di verifica

I test white box esercitano rami e limiti di validazione, mapping, parser e controller browser. I test black box verificano risultati osservabili: contratto comune degli adapter, copie isolate, assenze/errori, rendering, ordine, link e contenuti delle route. Fixture e client simulati rendono le prove deterministiche e indipendenti dalla rete.

V8/LCOV misura tutti i moduli JS/MJS/TS di `src`, con soglie 95% righe, 90% rami e 100% funzioni. `check-coverage.mjs` blocca anche i moduli attesi assenti dal report. Astro e CSS sono fuori da questa misura: richiedono rendering, verifica HTML della build e prove browser. Gli schemi Studio richiedono tipi, estrazione e build del pacchetto separato.

La suite include casi ordinari, dati vuoti o invalidi, asset mancanti, URL vietati, ID duplicati, navigazione, viewer e allineamento ai quadretti. Le prove browser e PDF valutano layout, tastiera, focus, scroll e impaginazione; non costituiscono una certificazione completa WCAG o cross-browser. I [comandi](../README.md#verifiche-e-build) e la [pipeline](pubblicazione.md) definiscono i controlli da rieseguire sulla revisione da consegnare.
