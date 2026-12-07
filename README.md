# BickSite

Sito personale di bickpenna in Astro, con Sanity per la gestione editoriale. La homepage presenta percorso, progetti in evidenza e contatto nello stile di un taccuino a quadretti. Progetti, dettagli e CV usano il nuovo PortfolioRepository; la homepage mantiene la sua implementazione attuale e viene affrontata nell’ultima fase. La build usa contenuti locali vuoti o i nuovi documenti Sanity; i contenuti dimostrativi sono disponibili soltanto nell’anteprima di sviluppo.

## Avvio locale

Usare Node dalla versione in `.nvmrc` (con nvm, `nvm install` e `nvm use`), poi `npm ci --ignore-scripts` e `npm run dev`. L’anteprima è disponibile sul percorso `/BickSite/` all’indirizzo indicato da Astro. Senza configurazione, il sito usa i dati locali inclusi.

Per rivedere il nuovo frontend, usare `npm run dev:portfolio -- --host 127.0.0.1 --port 4323` e aprire [Progetti](http://127.0.0.1:4323/BickSite/progetti/), [CV](http://127.0.0.1:4323/BickSite/cv/) o un [dettaglio dimostrativo](http://127.0.0.1:4323/BickSite/progetti/bottega-di-quartiere/). Questo comando abilita una demo dichiarata con quattro progetti e un curriculum sintetico, tramite InMemoryAdapter, e usa i dati locali per la homepage. `PORTFOLIO_DEMO` è applicato solo con `import.meta.env.DEV`: la build non usa le fixture e non contiene il relativo avviso. Non è previsto un deploy di questa anteprima.

Le nuove pagine usano `PORTFOLIO_SOURCE=local` (repository vuoto, predefinito) oppure `PORTFOLIO_SOURCE=sanity`, con `SANITY_PROJECT_ID`, `SANITY_DATASET` e l’eventuale token server `SANITY_API_READ_TOKEN`. `PORTFOLIO_LINK_HOSTS` contiene gli host HTTPS esatti ammessi per link, repository, demo e social, separati da virgole. La build legge sempre published; in sviluppo `PORTFOLIO_PREVIEW_DRAFTS=true` abilita la lettura delle bozze con un token Viewer obbligatorio. Il dettaglio progetto legge i contenuti correnti a ogni richiesta in dev, mentre la build mantiene i percorsi statici. Non vengono trasformati documenti vecchi né usata la demo in caso di errori. Le nuove pagine sono indipendenti dai testi della homepage. Le restanti istruzioni su `CONTENT_SOURCE` riguardano il provider della homepage.

Per rivedere i contenuti reali senza pubblicarli, impostare nel `.env` locale `PORTFOLIO_SOURCE=sanity`, `PORTFOLIO_DEMO=false`, `PORTFOLIO_PREVIEW_DRAFTS=true` e `PORTFOLIO_LINK_HOSTS=assoe.it,github.com`, con le variabili Sanity e il token Viewer. Avviare `CONTENT_SOURCE=local npm run dev -- --host 127.0.0.1 --port 4323` per lasciare la homepage sui dati locali. Progetti e CV mostrano un avviso di anteprima delle bozze. Nello Studio usare **Dominio portfolio · fase 1 → Profilo / Curriculum / Progetti**; salvare e ricaricare il sito per vedere gli aggiornamenti. I nuovi documenti reali sono preparati come bozze; il testo del progetto Assoe resta una prima stesura editoriale.

Email e telefono sono facoltativi: si possono omettere dal documento, senza recapiti fittizi. `isPublic` governa la visualizzazione di un recapito presente, non l’accesso al dataset: per il profilo attuale i recapiti personali sono omessi anche dal CMS, come scelto dall’utente.

Per collegare un progetto Sanity dedicato, copiare `.env.example` in `.env`, impostare `CONTENT_SOURCE=sanity`, `SANITY_PROJECT_ID` e `SANITY_DATASET`. Per un dataset privato aggiungere `SANITY_API_READ_TOKEN` di sola lettura: è una variabile server, senza prefisso `PUBLIC_`. La build legge soltanto documenti pubblicati, senza CDN, e fallisce per errori del CMS o contenuti obbligatori assenti. Non ripiega automaticamente sui dati locali.

Il progetto dedicato è **BickSite**, Project ID `6u44a4wq`, dataset pubblico `production`. Lo Studio locale è collegato a questo progetto. I nuovi documenti di profilo, curriculum e progetto sono preparati in bozza e si gestiscono nella sezione del nuovo dominio. Salvataggio delle bozze e pubblicazione rimangono passaggi distinti. La configurazione è nei file `.env` esclusi, senza token di scrittura.

Per lo Studio, eseguire `npm --prefix studio ci --ignore-scripts`, copiare `studio/.env.example` in `studio/.env` e impostare `SANITY_STUDIO_PROJECT_ID` e `SANITY_STUDIO_DATASET` sullo stesso progetto. Avviare con `npm --prefix studio run dev`, accedere a Sanity con un utente autorizzato e configurare l’origine locale indicata dal comando fra le origini CORS del progetto. Le variabili `SANITY_STUDIO_` sono pubbliche: non inserirvi token.

Il pannello contiene le sezioni precedenti **Homepage**, **Profilo e CV** e **Progetti**, ancora usate dalla homepage. I contenuti delle nuove pagine si gestiscono invece in **Dominio portfolio · fase 1 → Profilo / Curriculum / Progetti**. La homepage ha ID fisso `home`: **Contenuti della homepage** raccoglie titolo iniziale, appunti, etichette di navigazione e pulsanti, testi delle sezioni e fondo pagina. L’email pubblica si modifica nel profilo; lo sviluppo locale usa `hello@example.com`. **Progetti in evidenza** seleziona e ordina i riferimenti ai progetti: quelli ancora in bozza o non disponibili vengono omessi; senza selezione compare il messaggio modificabile nel CMS. Compilare e pubblicare deliberatamente homepage e profilo prima della prima build completa con Sanity. I documenti home precedenti, senza presentazione, mantengono la versione essenziale con titolo e descrizione; una presentazione incompleta genera un errore invece di usare testi locali. Esperienze, formazione e competenze sono elenchi ordinabili nel profilo. Il PDF del CV è un caricamento separato da mantenere aggiornato.

In **Homepage → Nome pubblico** si sceglie il nome mostrato nell’intestazione, nel fondo pagina e nell’illustrazione. Tutti i testi della homepage, inclusi metadati, sezioni, appunti ed etichette, possono usare `{nome}`: per esempio, `Piacere, {nome}.` segue il nome scelto senza riscrivere la frase. Il **Titolo della pagina (SEO)** è indipendente e può contenere `{nome}` oppure un testo libero. Le frasi scritte senza segnaposto restano letterali. Il nome del profilo/CV si gestisce nella relativa scheda. I documenti precedenti senza Nome pubblico usano il titolo della pagina; se il titolo contiene `{nome}`, il nome va compilato. La homepage locale usa i dati controllati inclusi: le sue modifiche Sanity entrano nella generazione con `CONTENT_SOURCE=sanity` e documenti pubblicati. L’anteprima delle bozze descritta sopra riguarda Progetti e CV.

**Homepage → Immagine iniziale** permette di caricare o scegliere l’immagine accanto alla presentazione. Il testo alternativo è obbligatorio per l’immagine scelta e può contenere `{nome}`. Senza selezione non appare alcuna immagine: la penna SVG predefinita è rimossa. Il componente condiviso conserva le proporzioni, espone dimensioni e sorgenti responsive e carica subito l’immagine iniziale; le immagini future possono usare il caricamento differito. Il provider accetta solo URL HTTPS del CDN immagini Sanity senza credenziali e con dimensioni valide; i dati locali non selezionano alcuna immagine.

Il profilo precedente comprende contatti, lingue, patenti, interessi, dichiarazioni e riferimenti ai progetti del CV. Le attività possono essere professionali, tecniche, istituzionali o di volontariato. Le date conservano la precisione disponibile (`2026`, `2026-03`, `2026-03-15`); se manca la data iniziale, indicare una nota sul periodo. I riferimenti ai progetti sono facoltativi e deboli per consentire di preparare bozze collegate prima della loro pubblicazione. Le note interne di revisione non vengono lette dal provider.

Il provider precedente della homepage espone `getHome()`, `getProfile()`, `getProjects()` e `getProject(slug)`. Locale e Sanity condividono mapping e validazione: anni, mesi e date reali senza inventare precisione, periodi coerenti, percorsi univoci e ordine editoriale. Un progetto non trovato restituisce `null`; un documento obbligatorio mancante o non valido genera un errore. La scheda progetto condivisa presenta riepilogo, ruolo, tecnologie e collegamento al dettaglio. Immagini del profilo e dei progetti, PDF e collegamenti esterni restano da integrare nelle pagine con le rispettive validazioni. I dati locali del profilo sono segnaposto di sviluppo e l’elenco progetti è vuoto: il CV effettivo è nella bozza Sanity e non viene copiato nei file pubblici della repository. Questa configurazione resta circoscritta alla homepage; Progetti e CV usano il nuovo repository e possono leggere le bozze come descritto sopra.

`/BickSite/progetti/` mostra tutti i progetti in una griglia di schede condivise con props di presentazione, senza ricerca o filtri per categoria. L’elenco e i dettagli sono consultabili senza JavaScript. Un’immagine mancante usa un’illustrazione CSS; i collegamenti esterni assenti non generano pulsanti fittizi.

`/BickSite/progetti/[slug]/` espone descrizione, ruolo, stack, anno, collegamenti disponibili, galleria e confronto prima/dopo secondo il modello Project. Mantiene il ritorno all’elenco e non propone altri progetti. `/BickSite/cv/` mostra profilo, lavoro, volontariato, formazione, competenze, lingue e certificazioni; omette sezioni e campi assenti. I recapiti sono resi soltanto con `isPublic=true`. Le date conservano la precisione della fonte e il testo del periodo può sovrascriverle. Il pulsante di stampa apre il dialogo del browser per stampare o salvare in PDF, con foglio di stile dedicato; non simula un PDF scaricabile.

La versione di Progetti e CV è approvata. La suite verifica il nuovo contratto, stati vuoti, errori e recupero, dettagli aggiornati in sviluppo, metadati, recapiti privati e stampa progressiva. I test di composizione iniettano il client e controllano sorgenti, allowlist e prospettiva published nelle build, senza rete. Le prove browser comprendono navigazione da tastiera, quattro larghezze e stampa/PDF; non costituiscono una certificazione completa di accessibilità o compatibilità fra browser.
## Struttura

| Percorso | Responsabilità |
| --- | --- |
| `Design/` | Sistema visivo e cinque prototipi di riferimento |
| `src/pages/` | Route Astro statiche in build, dettaglio progetto su richiesta in sviluppo |
| `src/layouts/`, `src/components/`, `src/styles/` | Documento, navigazione, fondo pagina, scheda progetto e variabili del sistema visivo condivisi |
| `src/assets/fonts/`, `public/fonts/` | Font serviti localmente e licenze Apache/OFL |
| `src/content/` | Provider della homepage e punto di composizione del PortfolioRepository per Progetti/CV |
| `src/presentation/`, `src/config/` | Props e date per la UI, testi e configurazione delle pagine |
| `src/domain/`, `src/adapters/` | Nuovo dominio TypeScript indipendente da Astro e adapter Sanity/in memoria; contratto e composizione in [docs/data-layer.md](docs/data-layer.md) |
| `studio/` | Pannello editoriale Sanity, schemi e dipendenze con lockfile separato |
| `studio/sanity/schemas/` | Schemi del nuovo dominio portfolio, separati dai documenti già usati dalle pagine |
| `tests/`, `scripts/` | Test del provider, verifica del report LCOV e dell’HTML prodotto |
| `.github/workflows/` | Controlli delle PR e pubblicazione su Pages |

## Verifiche e build

| Comando | Scopo |
| --- | --- |
| `npm ci --dry-run` | Verifica la coerenza del lockfile dopo modifiche alle dipendenze |
| `npm test` | Verifica provider locale/Sanity, homepage, CV, date, percorsi, immagini e configurazione; rende homepage, elenco e dettaglio con dati controllati per schede condivise, percorsi generabili, metadati, stato vuoto, campi assenti, escaping ed errori/recupero |
| `npm run test:domain` | Esegue solo i test TypeScript del nuovo dominio e degli adapter, senza rete o credenziali |
| `npm run test:coverage` | Genera LCOV con V8 e applica soglie del 95% sulle righe, 90% sui rami e 100% sulle funzioni |
| `npm run check` | Controlla tipi e componenti Astro |
| `npm run check:domain` | Controlla dominio, adapter e nuovi test con strict, exactOptionalPropertyTypes e noUncheckedIndexedAccess, senza dipendenze dal compilatore Astro |
| `npm run build` | Genera il sito statico in `dist/` |
| `npm run check:build` | Ispeziona tutte le pagine HTML generate: lingua, canonical, titolo principale e metadati, link e ancore interni, assenza di font/script remoti; in modalità locale confronta anche testi, stato vuoto ed email attesi. Legge `.env` se presente |
| `npm --prefix studio ci --dry-run --ignore-scripts` | Verifica il lockfile dello Studio dopo modifiche alle dipendenze |
| `npm --prefix studio run check` | Controlla tipi, configurazione e schemi dello Studio |
| `npm --prefix studio run check:schema` | Compila ed estrae lo schema Sanity in `studio/schema.json`, escluso da Git |
| `npm --prefix studio run build` | Genera lo Studio in `studio/dist/` senza distribuirlo |
| `npm --prefix studio audit --omit=dev --audit-level=high` | Verifica separatamente le dipendenze di produzione dello Studio |
| `npm audit --omit=dev --audit-level=high` | Verifica le dipendenze di produzione tramite il registro npm |
| `sonar-scanner -Dsonar.organization="$SONAR_ORGANIZATION" -Dsonar.projectKey="$SONAR_PROJECT_KEY"` | Analizza la stessa revisione con LCOV già generato e attende il Quality Gate |

L’analisi locale richiede SonarScanner CLI, `SONAR_TOKEN`, `SONAR_HOST_URL=https://sonarcloud.io` e le chiavi del progetto esportate nell’ambiente. In GitHub Actions le chiavi sono le variabili `SONAR_ORGANIZATION` e `SONAR_PROJECT_KEY`, il token è il secret `SONAR_TOKEN`. Il progetto SonarCloud deve usare l’analisi da CI e supportare le PR su entrambi i branch.

La CI frontend usa `CONTENT_SOURCE=local` e i test Sanity usano risposte simulate, senza accedere a un account. La CI dello Studio compila con il Project ID sintetico `bicktest` e dataset `production`: non crea né modifica un progetto remoto. Per eseguire gli stessi controlli senza progetto, esportare `SANITY_STUDIO_PROJECT_ID=bicktest` e `SANITY_STUDIO_DATASET=production`. La copertura V8 e il perimetro Sonar attuali riguardano il frontend e i suoi script; gli schemi dello Studio sono verificati tramite TypeScript, estrazione e build e restano fuori da tali metriche. La configurazione Vite dello Studio indica esplicitamente `studio/tsconfig.json`, così estrazione e build funzionano anche senza installare le dipendenze Astro della cartella superiore.

La fase dati aggiunge `PortfolioRepository` (`ContentAdapter`), `SanityAdapter` e `InMemoryAdapter`. I test e la copertura ordinari comprendono anche questi moduli; `npm run check` esegue inoltre il controllo TypeScript dedicato. Progetti, dettagli e CV usano ora il nuovo contratto; la homepage mantiene il provider precedente fino alla sua fase dedicata. Lo Studio espone i nuovi schemi nella sezione **Dominio portfolio · fase 1**, con singleton `portfolioProfile` e `portfolioResume` e documenti `portfolioProject`. Le nuove pagine leggono questi documenti quando PORTFOLIO_SOURCE=sanity; salvare una bozza non la pubblica e la demo non legge il CMS. Le regole di composizione, i valori predefiniti e i limiti della copertura sono descritti in [docs/data-layer.md](docs/data-layer.md).

Lo Studio fissa override mirati per `js-yaml`, `smol-toml`, `tar`, `ws` e `minimatch` nelle dipendenze indirette della CLI. Correggono gli avvisi di audit rilevati durante l’integrazione. `tar` e `minimatch` richiedono una major successiva ai vincoli dei rispettivi utilizzatori: la compatibilità verificata copre Node 24, compilazione dello schema, build e comandi CLI esercitati; rivalutare gli override quando Sanity aggiorna tali vincoli.

## Pull request e pubblicazione

Aprire i branch di lavoro da `develop` e indirizzare le PR a `develop`. Per un rilascio, aprire una PR da `develop` a `main`. Su entrambi i branch sono obbligatori i check GitHub Actions **Verifiche Astro** e **Quality Gate Sonar**, con il branch della PR aggiornato e le conversazioni risolte.

Il workflow `Verifica e pubblicazione` testa la revisione della PR e ripete i controlli sui push a `develop` e `main`. Su `main` pubblica l’artefatto già verificato dopo l’esito positivo dei job frontend, Studio e Sonar. Verificare il job **Pubblica su Pages** in Actions e il relativo deployment nell’ambiente `github-pages`. L’indirizzo previsto è [bickpenna.github.io/BickSite](https://bickpenna.github.io/BickSite/).

Il progetto Sanity e il collegamento dello Studio locale sono configurati; l’anteprima locale delle bozze di Progetti e CV è disponibile. L’hosting dello Studio, l’anteprima delle bozze della homepage e il trigger di aggiornamento di Pages restano da configurare. La CI usa ancora il contenuto locale: pubblicare un documento in Sanity non modifica automaticamente il sito su Pages. Le modifiche editoriali risiedono in Sanity e non generano commit Git; scegliere il passaggio da pubblicazione editoriale a build e deploy prima di abilitarlo. I segreti restano nelle variabili server e nei secret Actions, mai nell’artefatto statico.

Permanent Marker, Truculenta e Spline Sans Mono sono distribuiti con le licenze incluse in `public/fonts/`. Il sito serve i font dal proprio dominio, senza chiamate a Google Fonts dal browser.
