# BickSite

Portfolio personale di bickpenna, realizzato con Astro e TypeScript e pubblicato su [bickpenna.com](https://bickpenna.com/). Sanity gestisce profilo, curriculum, progetti e informative. Il sito genera pagine statiche; le bozze sono disponibili soltanto nell'anteprima locale.

## Avvio locale

Usare Node **24.23.0**, indicato in `.nvmrc`.

```sh
npm ci --ignore-scripts
cp .env.example .env
npm run dev
```

Aprire l'indirizzo indicato da Astro. La configurazione iniziale usa dati vuoti; per una demo sintetica eseguire `npm run dev:portfolio`. Demo e bozze sono ignorate nelle build.

Per collegare Sanity compilare queste variabili in `.env`:

| Variabile | Uso |
| --- | --- |
| `PORTFOLIO_SOURCE` | `local` per dati vuoti, `sanity` per il CMS |
| `SANITY_PROJECT_ID`, `SANITY_DATASET` | Progetto e dataset Sanity |
| `SANITY_API_READ_TOKEN` | Token server Viewer per dataset privati o bozze; mai con prefisso `PUBLIC_` |
| `PORTFOLIO_PREVIEW_DRAFTS` | `true` per leggere bozze in sviluppo; richiede il token |
| `PORTFOLIO_DEMO` | `true` per la demo in sviluppo |
| `PORTFOLIO_LINK_HOSTS` | Host HTTPS esatti ammessi per siti, repository, demo e social, separati da virgole |

Per l'anteprima reale impostare `PORTFOLIO_SOURCE=sanity`, `PORTFOLIO_DEMO=false` e `PORTFOLIO_PREVIEW_DRAFTS=true`, poi eseguire `npm run dev -- --host 127.0.0.1 --port 4323`. Un errore del CMS viene propagato senza sostituire i contenuti con dati dimostrativi.

Lo Studio è un pacchetto separato:

```sh
npm --prefix studio ci --ignore-scripts
cp studio/.env.example studio/.env
npm --prefix studio run dev
```

Compilare `SANITY_STUDIO_PROJECT_ID` e `SANITY_STUDIO_DATASET` e autorizzare l'origine locale nelle impostazioni CORS di Sanity. Le variabili `SANITY_STUDIO_` sono pubbliche e non devono contenere token. Lo [Studio online](https://bicksite.sanity.studio/) richiede un account autorizzato; progetto e gestione editoriale sono descritti nella [guida al CMS](docs/gestione-contenuti.md).

## Struttura

| Percorso | Responsabilità |
| --- | --- |
| `src/pages/` | Route e caricamento dei dati |
| `src/layouts/`, `src/components/`, `src/styles/` | Documento, navigazione, componenti condivisi e stili |
| `src/domain/`, `src/adapters/` | Modelli, validazione e accesso ai dati; [contratto del repository](docs/data-layer.md) |
| `src/content/` | Composizione del repository e fixture demo |
| `src/presentation/`, `src/config/`, `src/scripts/` | Trasformazioni per la UI, configurazione e interazioni browser |
| `src/assets/fonts/`, `public/` | Font locali, licenze e risorse pubbliche |
| `studio/` | Studio Sanity con dipendenze, schemi e build propri |
| `tests/`, `scripts/`, `.github/workflows/` | Test, controlli della build e pipeline |

Le [convenzioni dei collegamenti](docs/collegamenti.md) descrivono colori, navigazione e link Markdown nei testi dei progetti.

## Verifiche e build

Preparare l'anteprima e raccogliere l'approvazione prima di avviare i controlli, salvo richiesta esplicita di anticiparli. Prima di ogni commit e push eseguire l'intera pipeline su Node 24, con installazioni da lockfile in entrambi i pacchetti.

| Comando | Scopo |
| --- | --- |
| `npm test` | Dominio, adapter, composizione, presentazione e rendering |
| `npm run test:domain` | Test offline del dominio e degli adapter |
| `npm run test:coverage` | V8/LCOV: almeno 95% righe, 90% rami, 100% funzioni; tutti i moduli previsti presenti |
| `npm run check` | Componenti Astro e tipi del dominio |
| `npm run check:domain` | Controllo TypeScript dedicato a dominio, adapter e relativi test |
| `npm run build` | Sito statico in `dist/` |
| `npm run check:build` | HTML, metadati, link, ancore, sitemap e completezza delle informative sull'output appena generato |
| `npm audit --omit=dev --audit-level=high` | Dipendenze di produzione frontend |
| `npm --prefix studio run check` | Tipi dello Studio |
| `npm --prefix studio run check:schema` | Estrazione locale dello schema, esclusa da Git |
| `npm --prefix studio run build` | Studio in `studio/dist/` |
| `npm --prefix studio audit --omit=dev --audit-level=high` | Dipendenze di produzione Studio |
| `sonar-scanner -Dsonar.organization="$SONAR_ORGANIZATION" -Dsonar.projectKey="$SONAR_PROJECT_KEY"` | Analisi degli stessi sorgenti con LCOV e attesa del Quality Gate |

Dopo modifiche alle dipendenze verificare anche i lockfile con `npm ci --dry-run` e `npm --prefix studio ci --dry-run --ignore-scripts`, quindi ripetere gli audit.

I test usano fixture e client simulati senza rete. Build e controllo HTML di CI leggono i contenuti pubblicati con `PORTFOLIO_SOURCE=sanity`, `SANITY_PROJECT_ID`, `SANITY_DATASET` e `PORTFOLIO_LINK_HOSTS`; il dataset pubblico non richiede un token. Il job Studio usa una configurazione sintetica senza scritture remote. V8 misura JS/MJS/TS di `src`; Astro e CSS richiedono rendering, controlli HTML e prove browser.

Sonar locale richiede SonarScanner CLI e le variabili `SONAR_HOST_URL`, `SONAR_ORGANIZATION`, `SONAR_PROJECT_KEY` e `SONAR_TOKEN`. Il Quality Gate sugli stessi sorgenti è obbligatorio prima di commit e push. Pipeline e configurazione del rilascio sono descritte nella [guida alla pubblicazione](docs/pubblicazione.md).

## Pubblicazione

I branch di lavoro partono da `develop`; le PR verso `develop` vengono integrate con squash dopo pipeline locale, Quality Gate e CI della PR sulla revisione proposta. `main` è il ramo di pubblicazione e richiede una richiesta di rilascio distinta.

Il workflow **Verifica e pubblicazione** verifica PR e push a `develop`/`main`. Su `main`, dopo i job frontend, Studio e Sonar, distribuisce l'artefatto su GitHub Pages. Verificare il job **Pubblica su Pages**, il deployment `github-pages` e il sito pubblico.

Pubblicare un documento in Sanity non avvia Pages: per aggiornamenti editoriali avviare manualmente il workflow su `main` dopo la pubblicazione nello Studio. Il [dettaglio operativo](docs/pubblicazione.md) comprende dominio, verifiche del rilascio e aggiornamenti degli schemi.

Il codice originale usa la [licenza MIT](LICENSE). Testi, curriculum, immagini, schermate e marchi seguono le condizioni di [NOTICE.md](NOTICE.md) e della pagina `/licenze/`. I font sono serviti localmente, con licenze incluse in `public/fonts/`. Il sito non integra analytics o tracker.
