# BickSite

Sito personale di bickpenna in Astro. La base genera una homepage statica tramite un adapter di contenuti locali. I prototipi in `Design/` guidano le future pagine di curriculum, portfolio e richieste di progetto.

## Avvio locale

Usare la versione di Node indicata in `.nvmrc` (con nvm, eseguire `nvm install`), poi `npm ci` e `npm run dev`. L’anteprima è disponibile sul percorso `/BickSite/` all’indirizzo indicato da Astro. Per lo sviluppo locale basta il contenuto incluso nel repository.

## Struttura

| Percorso | Responsabilità |
| --- | --- |
| `Design/` | Sistema visivo e cinque prototipi di riferimento |
| `src/pages/` | Route statiche Astro |
| `src/content/` | Contratto del provider, scelta dell’adapter e dati della homepage |
| `tests/`, `scripts/` | Test del provider, verifica del report LCOV e dell’HTML prodotto |
| `.github/workflows/` | Controlli delle PR e pubblicazione su Pages |
| `docs/analisi-e-architettura.md` | Architettura, verifiche e storico degli interventi |

## Verifiche e build

| Comando | Scopo |
| --- | --- |
| `npm ci --dry-run` | Verifica la coerenza del lockfile dopo modifiche alle dipendenze |
| `npm test` | Verifica il contratto del provider e la gestione dei dati |
| `npm run test:coverage` | Genera LCOV con V8 e applica soglie del 95% sulle righe, 90% sui rami e 100% sulle funzioni |
| `npm run check` | Controlla tipi e componenti Astro |
| `npm run build` | Genera il sito statico in `dist/` |
| `npm run check:build` | Confronta contenuto, lingua e metadati della homepage generata con i dati attesi |
| `npm audit --omit=dev --audit-level=high` | Verifica le dipendenze di produzione tramite il registro npm |
| `sonar-scanner -Dsonar.organization="$SONAR_ORGANIZATION" -Dsonar.projectKey="$SONAR_PROJECT_KEY"` | Analizza la stessa revisione con LCOV già generato e attende il Quality Gate |

L’analisi locale richiede SonarScanner CLI, `SONAR_TOKEN`, `SONAR_HOST_URL=https://sonarcloud.io` e le chiavi del progetto esportate nell’ambiente. In GitHub Actions le chiavi sono le variabili `SONAR_ORGANIZATION` e `SONAR_PROJECT_KEY`, il token è il secret `SONAR_TOKEN`. Il progetto SonarCloud deve usare l’analisi da CI e supportare le PR su entrambi i branch.

## Pull request e pubblicazione

Aprire i branch di lavoro da `develop` e indirizzare le PR a `develop`. Per un rilascio, aprire una PR da `develop` a `main`. Su entrambi i branch sono obbligatori i check GitHub Actions **Verifiche Astro** e **Quality Gate Sonar**, con il branch della PR aggiornato e le conversazioni risolte.

Il workflow `Verifica e pubblicazione` testa la revisione della PR e ripete i controlli sui push a `develop` e `main`. Su `main` pubblica l’artefatto già verificato dopo l’esito positivo di entrambi i job. Verificare il job **Pubblica su Pages** in Actions e il relativo deployment nell’ambiente `github-pages`. L’indirizzo previsto è [bickpenna.github.io/BickSite](https://bickpenna.github.io/BickSite/).
