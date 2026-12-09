# BickSite

Portfolio personale di bickpenna in Astro e TypeScript, con contenuti gestiti in Sanity. La homepage presenta una breve bio, un’immagine facoltativa, il collegamento al CV e i progetti in evidenza. Homepage, archivio, dettagli e curriculum usano lo stesso `PortfolioRepository`, indipendente da Astro e dal formato del CMS.

## Avvio locale

Usare Node nella versione di `.nvmrc`, poi `npm ci --ignore-scripts` e `npm run dev`. Il sito è disponibile alla radice `/` all’indirizzo indicato da Astro. Senza configurazione, il repository locale contiene dati vuoti.

Copiare `.env.example` in `.env` e scegliere la sorgente:

| Variabile | Uso |
| --- | --- |
| `PORTFOLIO_SOURCE` | `local` per dati vuoti, `sanity` per il CMS |
| `SANITY_PROJECT_ID`, `SANITY_DATASET` | Destinazione Sanity quando la sorgente è `sanity` |
| `SANITY_API_READ_TOKEN` | Token server Viewer per dataset privati o bozze, senza prefisso `PUBLIC_` |
| `PORTFOLIO_PREVIEW_DRAFTS` | `true` per leggere bozze solo in sviluppo; richiede il token Viewer |
| `PORTFOLIO_DEMO` | `true` per fixture sintetiche esplicite solo in sviluppo |
| `PORTFOLIO_LINK_HOSTS` | Host HTTPS esatti ammessi per link, repository, demo e social, separati da virgole |

Per l’anteprima reale usare `PORTFOLIO_SOURCE=sanity`, `PORTFOLIO_DEMO=false`, `PORTFOLIO_PREVIEW_DRAFTS=true` e gli host `assoe.it,github.com`, con le variabili Sanity e il token Viewer. Avviare `npm run dev -- --host 127.0.0.1 --port 4323` e aprire [Homepage](http://127.0.0.1:4323/), [Progetti](http://127.0.0.1:4323/progetti/), [CV](http://127.0.0.1:4323/cv/) o [Assoe](http://127.0.0.1:4323/progetti/sito-assoe/). Le modifiche salvate in bozza appaiono ricaricando la pagina; non vengono pubblicate. I dettagli sono resi su richiesta in sviluppo; la build genera percorsi statici e legge sempre published.

`npm run dev:portfolio -- --host 127.0.0.1 --port 4323` abilita la demo dichiarata con quattro progetti e un curriculum sintetico. Le build ignorano i flag demo/drafts. Un errore del CMS interrompe il caricamento senza ripiegare sulle fixture. `CONTENT_SOURCE` e il provider precedente sono rimossi.

Lo Studio usa un pacchetto separato: `npm --prefix studio ci --ignore-scripts`, copiare `studio/.env.example` in `studio/.env`, compilare `SANITY_STUDIO_PROJECT_ID` e `SANITY_STUDIO_DATASET`, quindi `npm --prefix studio run dev`. Configurare l’origine locale fra le origini CORS del progetto. Le variabili `SANITY_STUDIO_` sono pubbliche: non inserirvi token.

Lo [Studio online](https://bicksite.sanity.studio/) è collegato allo stesso progetto e richiede un account Sanity autorizzato; il servizio reindirizza al Dashboard. Non richiede un server locale avviato.

Il progetto dedicato è **BickSite**, Project ID `6u44a4wq`, dataset pubblico `production`. Il pannello contiene:

- **Profilo e homepage**: nome, bio breve condivisa con il CV e **Immagine della homepage**. L’immagine è facoltativa; quando selezionata richiede testo alternativo e può avere una didascalia. Senza immagine non viene mostrato un sostituto fittizio.
- **Curriculum**: lavoro, volontariato, formazione, competenze, lingue e certificazioni. Le esperienze conservano l’ordine editoriale degli array.
- **Progetti**: il flag **In evidenza** seleziona i progetti della homepage, nell’**Ordine editoriale** impostato per l’archivio. Senza progetti selezionati compare uno stato vuoto; gli altri progetti restano nell’archivio.

Le immagini sono risolte dall’adapter in URL HTTPS del CDN Sanity, testo alternativo e didascalia. Le pagine non leggono riferimenti o metadati CMS. La homepage usa soltanto la bio breve, senza duplicare il curriculum o i recapiti. Email e telefono sono facoltativi e il profilo attuale li omette interamente; `isPublic` governa solo la visualizzazione di un recapito presente, non l’accesso al dataset pubblico.

L’archivio non include ricerca o filtri. Le schede condivise con la homepage mostrano la prima immagine della galleria e al massimo tre tecnologie. Il dettaglio presenta una copertina grande, il confronto prima/dopo e un racconto illustrato: ogni sezione inserisce le schermate pertinenti fra i paragrafi. Il testo è scuro, i titoli alternano verde e rosso; su desktop le immagini si alternano a tutta larghezza o con testo che scorre intorno, su mobile seguono l’ordine di lettura. I progetti senza sezioni usano descrizione semplice e galleria. Il componente immagini condiviso apre tutte le foto in un solo visualizzatore sopra la pagina, con zoom, chiusura tramite pulsante/Esc/sfondo e ripristino di posizione e focus. Lo stack completo resta nella sezione espandibile «Strumenti e dettagli». Il primo elemento della galleria è la copertina e non viene ripetuto nella sezione delle schermate. Senza immagini rimane l’illustrazione; i campi assenti non generano sezioni o ancore vuote. Il ritorno all’elenco resta disponibile, senza progetti suggeriti.

Nel pannello Progetti, il campo «Racconto illustrato» contiene sezioni riordinabili con titolo, testo e immagini. Il racconto resta interamente nel CMS e le immagini possono accompagnare le scelte che illustrano. Inserire alt e didascalia, scegliere la copertina come primo elemento della galleria e le due immagini del confronto. Il riepilogo serve anche alle schede e ai metadati. Anteprima e pubblicazione rimangono passaggi distinti; modificare lo schema richiede anche aggiornare lo Studio.

Il CV stampa tramite il browser o salva in PDF con stili dedicati. I documenti dei vecchi tipi restano nel dataset, ma non sono letti dalle pagine né esposti nello Studio corrente. Non sono previste conversioni o retrocompatibilità.

La homepage è approvata. I test verificano bio breve, selezione featured e ordine editoriale, immagine opzionale, alt/didascalia, riferimenti non risolti, URL invalidi, metadati, stati vuoti ed errori. Le prove browser comprendono la home reale senza immagine e una build controllata con immagine caricata a 320/390/768/1440px, tastiera, focus e collegamenti. Non costituiscono una certificazione completa WCAG o cross-browser, né un caricamento reale di un’immagine nello Studio.

## Struttura

| Percorso | Responsabilità |
| --- | --- |
| `Design/` | Sistema visivo e prototipi di riferimento |
| `src/pages/` | Route Astro e caricamento dei dati dal repository |
| `src/layouts/`, `src/components/`, `src/styles/` | Layout, navigazione, introduzione, schede e immagini condivisi, stili e variabili visive |
| `src/assets/fonts/`, `public/fonts/` | Font locali e licenze Apache/OFL |
| `src/content/` | Composizione del repository e fixture dimostrative solo in sviluppo |
| `src/presentation/`, `src/config/` | Props e date per la UI, testi e configurazione delle pagine |
| `src/domain/`, `src/adapters/` | Modelli, validazione e adapter Sanity/in memoria; contratto in [docs/data-layer.md](docs/data-layer.md) |
| `studio/sanity/schemas/` | Schemi del dominio portfolio |
| `tests/`, `scripts/` | Test unitari/rendering e verifiche LCOV/HTML |
| `.github/workflows/` | Pipeline delle PR e pubblicazione su Pages |

## Verifiche e build

| Comando | Scopo |
| --- | --- |
| `npm ci --dry-run` | Coerenza del lockfile dopo modifiche alle dipendenze |
| `npm test` | Dominio, adapter, composizione, presentazione, route e rendering con dati controllati |
| `npm run test:domain` | Unit test offline del dominio e degli adapter |
| `npm run test:coverage` | V8/LCOV: almeno 95% righe, 90% rami, 100% funzioni e presenza di tutti i moduli previsti |
| `npm run check` | Tipi e componenti Astro, poi controllo dedicato del dominio |
| `npm run check:domain` | Dominio e relativi test con strict, exactOptionalPropertyTypes e noUncheckedIndexedAccess |
| `npm run build` | Sito statico in `dist/` |
| `npm run check:build` | HTML, metadati social, percorsi/ancore e file pubblici, sitemap coerente con le route, assenza di anteprime e blocco se la privacy è ancora in bozza |
| `npm audit --omit=dev --audit-level=high` | Dipendenze di produzione frontend |
| `npm --prefix studio ci --dry-run --ignore-scripts` | Coerenza del lockfile Studio dopo modifiche alle dipendenze |
| `npm --prefix studio run check` | Tipi e schemi dello Studio |
| `npm --prefix studio run check:schema` | Estrazione locale dello schema in `studio/schema.json`, escluso da Git |
| `npm --prefix studio run build` | Studio in `studio/dist/`, senza pubblicarlo |
| `npm --prefix studio audit --omit=dev --audit-level=high` | Dipendenze di produzione Studio |
| `sonar-scanner -Dsonar.organization="$SONAR_ORGANIZATION" -Dsonar.projectKey="$SONAR_PROJECT_KEY"` | Analisi degli stessi sorgenti con LCOV e attesa del Quality Gate |

Usare Node 24, i lockfile e `npm ci --ignore-scripts` in entrambi i pacchetti. Per Sonar locale occorrono SonarScanner CLI e le variabili `SONAR_TOKEN`, `SONAR_HOST_URL`, `SONAR_ORGANIZATION`, `SONAR_PROJECT_KEY`. In CI le chiavi sono variabili GitHub e il token è un secret. L’analisi da CI deve supportare le PR sui due branch.

I test della CI frontend usano `PORTFOLIO_SOURCE=local` e iniettano un client simulato senza rete o account. Build e controllo HTML usano invece `PORTFOLIO_SOURCE=sanity` con le variabili Actions `SANITY_PROJECT_ID`, `SANITY_DATASET` e `PORTFOLIO_LINK_HOSTS`, per generare e verificare i contenuti pubblicati reali. Il dataset pubblico non richiede token di lettura in CI. Studio usa `SANITY_STUDIO_PROJECT_ID=bicktest`, `SANITY_STUDIO_DATASET=production`, senza scritture remote. V8 riguarda i moduli eseguibili JS/MJS/TS di `src`; Astro/CSS richiedono rendering e browser, gli schemi Studio tipi/estrazione/build. La configurazione Vite Studio indica il suo `tsconfig.json` e mantiene separato il pacchetto.

Lo Studio fissa override mirati per `js-yaml`, `smol-toml`, `tar`, `ws` e `minimatch` nelle dipendenze CLI. Le major imposte a `tar` e `minimatch` richiedono di rivalutare compatibilità e audit quando Sanity aggiorna i relativi vincoli.

## Pull request e pubblicazione

Aprire branch da `develop` aggiornato e PR verso `develop`, integrate con squash dopo pipeline locale, Quality Gate e CI della PR sulla revisione proposta. `main` è il ramo di pubblicazione e richiede una richiesta di rilascio distinta.

Il workflow `Verifica e pubblicazione` verifica PR e push a `develop`/`main`. Solo su `main` distribuisce l’artefatto verificato dopo i job frontend, Studio e Sonar. Verificare **Pubblica su Pages** in Actions e il deployment `github-pages`. Il dominio di pubblicazione è [bickpenna.com](https://bickpenna.com/), alla radice. Dopo il collegamento del dominio verificare anche il reindirizzamento dei precedenti URL [bickpenna.github.io/BickSite](https://bickpenna.github.io/BickSite/).

GitHub Actions richiede il dominio nelle impostazioni Pages, senza file `CNAME`. Il codice include `robots.txt`, sitemap XML dei progetti pubblicati, 404 personalizzata con `noindex`, favicon e immagine social. Privacy e licenze sono collegate nel footer. Il recapito privacy pubblico e i profili Instagram/GitHub approvati sono configurati in `src/config/publication.ts`. La privacy è indicizzabile; se il recapito viene rimosso, torna in bozza e `check:build` blocca il rilascio. I social sono semplici link nel footer, senza incorporamenti o tracciamento. Non sono presenti analytics o tracker; nessun banner di consenso è aggiunto per questa configurazione.

Per collegare il dominio, verificare prima la proprietà nelle impostazioni Pages dell’account GitHub con il TXT fornito, poi impostare `bickpenna.com` in **Settings → Pages → Custom domain** della repository. In **Spaceship → Advanced DNS → Custom records** configurare i record seguenti, conservando quelli della posta e il TXT di verifica:

| Tipo | Host | Valore |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `bickpenna.github.io` |

Sostituire soltanto record web di parcheggio o in conflitto su `@`/`www`, inclusi eventuali AAAA di altri hosting. Coordinare il deploy alla radice con il cambio dominio; dopo la propagazione abilitare **Enforce HTTPS**. Verificare redirect da HTTP e `www`, tutte le route, 404 anche annidata, sitemap, robots, licenze e asset. Le [istruzioni GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) e la [guida DNS Spaceship](https://www.spaceship.com/knowledgebase/dns-records-types/) descrivono i passaggi. Dopo il rilascio, verificare il dominio in Search Console e inviare `https://bickpenna.com/sitemap.xml`; l’indicizzazione non è garantita dalla sitemap.

Contenuti Sanity e codice hanno cicli distinti: salvare una bozza non pubblica, pubblicare un documento non avvia automaticamente Pages. La build in CI legge i documenti pubblicati del dataset configurato; i push su `main` distribuiscono l’output su Pages. Per aggiornamenti solo editoriali, pubblicare nello Studio e avviare manualmente il workflow su `main`. Lo Studio è ospitato su Sanity; anteprima remota e trigger automatico dal CMS restano separati. I segreti non entrano nell’artefatto statico.

Il codice originale usa la [licenza MIT](LICENSE). Testi, curriculum, immagini, schermate e marchi sono esclusi da tale concessione; ambito e attribuzioni sono in [NOTICE.md](NOTICE.md) e nella pagina `/licenze/`. Permanent Marker, Truculenta e Spline Sans Mono sono serviti localmente, con licenze incluse in `public/fonts/`. Il testo MIT pubblico è generato da `LICENSE`, senza una seconda copia da mantenere.
