# BickSite

Sito personale di bickpenna in Astro, con Sanity per la gestione editoriale. La base genera una homepage statica dal provider locale o da Sanity durante la build. Lo Studio separato definisce homepage, profilo/CV e progetti; le relative pagine restano da implementare a partire dai prototipi in `Design/`.

## Avvio locale

Usare Node dalla versione in `.nvmrc` (con nvm, `nvm install` e `nvm use`), poi `npm ci --ignore-scripts` e `npm run dev`. L’anteprima è disponibile sul percorso `/BickSite/` all’indirizzo indicato da Astro. Senza configurazione, il sito usa i dati locali inclusi.

Per collegare un progetto Sanity dedicato, copiare `.env.example` in `.env`, impostare `CONTENT_SOURCE=sanity`, `SANITY_PROJECT_ID` e `SANITY_DATASET`. Per un dataset privato aggiungere `SANITY_API_READ_TOKEN` di sola lettura: è una variabile server, senza prefisso `PUBLIC_`. La build legge soltanto documenti pubblicati, senza CDN, e fallisce per errori del CMS o contenuti obbligatori assenti. Non ripiega automaticamente sui dati locali.

Il progetto dedicato è **BickSite**, Project ID `6u44a4wq`, dataset pubblico `production`. Lo Studio locale è collegato a questo progetto. Contiene le bozze iniziali e il CV compilato, ancora senza documenti del sito pubblicati: mantenere `CONTENT_SOURCE=local` fino alla pubblicazione deliberata dei primi contenuti validi. La configurazione è nei file `.env` esclusi, senza token di scrittura.

Per lo Studio, eseguire `npm --prefix studio ci --ignore-scripts`, copiare `studio/.env.example` in `studio/.env` e impostare `SANITY_STUDIO_PROJECT_ID` e `SANITY_STUDIO_DATASET` sullo stesso progetto. Avviare con `npm --prefix studio run dev`, accedere a Sanity con un utente autorizzato e configurare l’origine locale indicata dal comando fra le origini CORS del progetto. Le variabili `SANITY_STUDIO_` sono pubbliche: non inserirvi token.

Il pannello contiene **Homepage**, **Profilo e CV** e **Progetti**. La homepage ha ID fisso `home`; compilare e pubblicare titolo e descrizione prima della prima build con Sanity. Esperienze, formazione e competenze sono elenchi ordinabili nel profilo. Il PDF del CV è un caricamento separato da mantenere aggiornato.

Il profilo comprende contatti, lingue, patenti, interessi, dichiarazioni e riferimenti ai progetti del CV. Le attività possono essere professionali, tecniche, istituzionali o di volontariato. Le date conservano la precisione disponibile (`2026`, `2026-03`, `2026-03-15`); se manca la data iniziale, indicare una nota sul periodo. I riferimenti ai progetti sono facoltativi e deboli per consentire di preparare bozze collegate prima della loro pubblicazione. Le note interne di revisione non vengono lette dal provider.

Il provider espone `getHome()`, `getProfile()`, `getProjects()` e `getProject(slug)`. Locale e Sanity condividono mapping e validazione: anni, mesi e date reali senza inventare precisione, periodi coerenti, percorsi univoci e ordine editoriale. Un progetto non trovato restituisce `null`; un documento obbligatorio mancante o non valido genera un errore. Il caso studio è restituito come testo semplice. Immagini, PDF, collegamenti esterni e selezione dei progetti in evidenza restano da integrare nelle pagine con le rispettive validazioni. Il sito servito contiene per ora soltanto la homepage tecnica. I dati locali del profilo sono segnaposto di sviluppo e l’elenco progetti è vuoto: il CV effettivo è nella bozza Sanity e non viene copiato nei file pubblici della repository.

## Struttura

| Percorso | Responsabilità |
| --- | --- |
| `Design/` | Sistema visivo e cinque prototipi di riferimento |
| `src/pages/` | Route statiche Astro |
| `src/content/` | Provider locale/Sanity, query, mapping e validazione di homepage, CV e progetti |
| `studio/` | Pannello editoriale Sanity, schemi e dipendenze con lockfile separato |
| `tests/`, `scripts/` | Test del provider, verifica del report LCOV e dell’HTML prodotto |
| `.github/workflows/` | Controlli delle PR e pubblicazione su Pages |

## Verifiche e build

| Comando | Scopo |
| --- | --- |
| `npm ci --dry-run` | Verifica la coerenza del lockfile dopo modifiche alle dipendenze |
| `npm test` | Verifica provider locale/Sanity, CV, date, percorsi e ordinamento progetti, configurazione ed errori con risposte controllate |
| `npm run test:coverage` | Genera LCOV con V8 e applica soglie del 95% sulle righe, 90% sui rami e 100% sulle funzioni |
| `npm run check` | Controlla tipi e componenti Astro |
| `npm run build` | Genera il sito statico in `dist/` |
| `npm run check:build` | Verifica lingua, canonical e coerenza fra contenuto e metadati; in modalità locale confronta anche i dati attesi. Legge `.env` se presente |
| `npm --prefix studio ci --dry-run --ignore-scripts` | Verifica il lockfile dello Studio dopo modifiche alle dipendenze |
| `npm --prefix studio run check` | Controlla tipi, configurazione e schemi dello Studio |
| `npm --prefix studio run check:schema` | Compila ed estrae lo schema Sanity in `studio/schema.json`, escluso da Git |
| `npm --prefix studio run build` | Genera lo Studio in `studio/dist/` senza distribuirlo |
| `npm --prefix studio audit --omit=dev --audit-level=high` | Verifica separatamente le dipendenze di produzione dello Studio |
| `npm audit --omit=dev --audit-level=high` | Verifica le dipendenze di produzione tramite il registro npm |
| `sonar-scanner -Dsonar.organization="$SONAR_ORGANIZATION" -Dsonar.projectKey="$SONAR_PROJECT_KEY"` | Analizza la stessa revisione con LCOV già generato e attende il Quality Gate |

L’analisi locale richiede SonarScanner CLI, `SONAR_TOKEN`, `SONAR_HOST_URL=https://sonarcloud.io` e le chiavi del progetto esportate nell’ambiente. In GitHub Actions le chiavi sono le variabili `SONAR_ORGANIZATION` e `SONAR_PROJECT_KEY`, il token è il secret `SONAR_TOKEN`. Il progetto SonarCloud deve usare l’analisi da CI e supportare le PR su entrambi i branch.

La CI frontend usa `CONTENT_SOURCE=local` e i test Sanity usano risposte simulate, senza accedere a un account. La CI dello Studio compila con il Project ID sintetico `bicktest` e dataset `production`: non crea né modifica un progetto remoto. Per eseguire gli stessi controlli senza progetto, esportare `SANITY_STUDIO_PROJECT_ID=bicktest` e `SANITY_STUDIO_DATASET=production`. La copertura V8 e il perimetro Sonar attuali riguardano il frontend e i suoi script; gli schemi dello Studio sono verificati tramite TypeScript, estrazione e build e restano fuori da tali metriche. La configurazione Vite dello Studio indica esplicitamente `studio/tsconfig.json`, così estrazione e build funzionano anche senza installare le dipendenze Astro della cartella superiore.

Lo Studio fissa override mirati per `js-yaml`, `smol-toml`, `tar`, `ws` e `minimatch` nelle dipendenze indirette della CLI. Correggono gli avvisi di audit rilevati durante l’integrazione. `tar` e `minimatch` richiedono una major successiva ai vincoli dei rispettivi utilizzatori: la compatibilità verificata copre Node 24, compilazione dello schema, build e comandi CLI esercitati; rivalutare gli override quando Sanity aggiorna tali vincoli.

## Pull request e pubblicazione

Aprire i branch di lavoro da `develop` e indirizzare le PR a `develop`. Per un rilascio, aprire una PR da `develop` a `main`. Su entrambi i branch sono obbligatori i check GitHub Actions **Verifiche Astro** e **Quality Gate Sonar**, con il branch della PR aggiornato e le conversazioni risolte.

Il workflow `Verifica e pubblicazione` testa la revisione della PR e ripete i controlli sui push a `develop` e `main`. Su `main` pubblica l’artefatto già verificato dopo l’esito positivo dei job frontend, Studio e Sonar. Verificare il job **Pubblica su Pages** in Actions e il relativo deployment nell’ambiente `github-pages`. L’indirizzo previsto è [bickpenna.github.io/BickSite](https://bickpenna.github.io/BickSite/).

Il progetto Sanity e il collegamento dello Studio locale sono configurati; l’hosting dello Studio, l’anteprima delle bozze nel sito e il trigger di aggiornamento di Pages restano da configurare. La CI usa ancora il contenuto locale: pubblicare un documento in Sanity non modifica automaticamente il sito su Pages. Le modifiche editoriali risiedono in Sanity e non generano commit Git; scegliere il passaggio da pubblicazione editoriale a build e deploy prima di abilitarlo. I segreti restano nelle variabili server e nei secret Actions, mai nell’artefatto statico.
