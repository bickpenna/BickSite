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

Per l’anteprima reale usare `PORTFOLIO_SOURCE=sanity`, `PORTFOLIO_DEMO=false`, `PORTFOLIO_PREVIEW_DRAFTS=true` e gli host `assoe.it,github.com,www.instagram.com,instagram.com`, con le variabili Sanity e il token Viewer. Avviare `npm run dev -- --host 127.0.0.1 --port 4323` e aprire [Homepage](http://127.0.0.1:4323/), [Progetti](http://127.0.0.1:4323/progetti/), [CV](http://127.0.0.1:4323/cv/) o [Assoe](http://127.0.0.1:4323/progetti/sito-assoe/). Le modifiche salvate in bozza appaiono ricaricando la pagina; non vengono pubblicate. I dettagli sono resi su richiesta in sviluppo; la build genera percorsi statici e legge sempre published.

`npm run dev:portfolio -- --host 127.0.0.1 --port 4323` abilita la demo dichiarata con quattro progetti e un curriculum sintetico. Le build ignorano i flag demo/drafts. Un errore del CMS interrompe il caricamento senza ripiegare sulle fixture. `CONTENT_SOURCE` e il provider precedente sono rimossi.

Lo Studio usa un pacchetto separato: `npm --prefix studio ci --ignore-scripts`, copiare `studio/.env.example` in `studio/.env`, compilare `SANITY_STUDIO_PROJECT_ID` e `SANITY_STUDIO_DATASET`, quindi `npm --prefix studio run dev`. Configurare l’origine locale fra le origini CORS del progetto. Le variabili `SANITY_STUDIO_` sono pubbliche: non inserirvi token.

Lo [Studio online](https://bicksite.sanity.studio/) è collegato allo stesso progetto e richiede un account Sanity autorizzato; il servizio reindirizza al Dashboard. Non richiede un server locale avviato.

Il progetto dedicato è **BickSite**, Project ID `6u44a4wq`, dataset pubblico `production`. Il pannello contiene:

- **Profilo e homepage**: nome, bio breve condivisa con il CV, titolo della sezione contatti, social ordinabili e **Immagine della homepage**. Ogni social può essere mostrato in homepage; tutti i social compilati compaiono nel CV. I pulsanti mostrano solo il nome della piattaforma, senza nickname o frecce. I collegamenti sono condivisi tra le due pagine e non compaiono nel footer. L’immagine della homepage usa l’asterisco rosso senza scritta, selezionabile da Sanity e salvato in `public/branding/asterisco.svg`. L’intestazione mantiene il marchio testuale `bickpenna*`; il footer ne riprende solo l’asterisco rosso, seguito dalla nota «Don't be evil. For real though.» e dai link alle informative. L’immagine della homepage è statica e non apre il visualizzatore; compare solo sopra 60rem (960px), senza lasciare spazio vuoto sugli schermi più piccoli. La variante con scritta è salvata in `public/branding/bickpenna-asterisco.svg`; entrambe sono nella libreria Sanity, selezionabili nello stesso campo immagine. L’immagine è facoltativa; quando selezionata richiede testo alternativo e può avere una didascalia. Senza immagine non viene mostrato un sostituto fittizio.
- **Curriculum**: lavoro, volontariato e attività istituzionali, formazione, competenze, lingue e certificazioni. Titoli delle sezioni lavoro e volontariato modificabili; le voci conservano l’ordine degli array. Il Servizio Civile appartiene al lavoro, lo scrutatore alle attività istituzionali. L’indice del CV e quello dei progetti riusano `SectionLink`: asterisco del font del marchio e testo sempre sottolineato in verde, con evidenziatore azzurro durante hover e focus, con lo stesso carattere e altezza cliccabile minima di 44px. Il CV dispone i link su due colonne e su una negli schermi stretti.
- **Categorie e colori**: categorie riutilizzabili con nome e colore modificabili. Il selettore offre nero, blu, rosso e verde come partenza, più un colore personalizzato. Pro bono, Lavori e Progetti universitari sono le categorie iniziali.
- **Impostazioni del sito**: favicon (SVG locale in `public/favicon.svg`, asterisco rosso del marchio), email privacy, data di aggiornamento e contenuti completi di Privacy e cookie e Licenze e crediti; sezioni, paragrafi e collegamenti sono ordinabili. I valori editoriali non hanno copie di ripiego nel codice.
- **Progetti**: categoria e colore dal riferimento CMS e posizione manuale tramite **Ordine editoriale** (numeri piccoli prima). Il flag **In evidenza nella homepage** seleziona al massimo tre progetti, nell’**Ordine editoriale** impostato per l’archivio. Sanity segnala il superamento del limite e la homepage mostra comunque solo i primi tre selezionati. Senza selezioni compare uno stato vuoto; la pagina Progetti conserva tutti i progetti ed è la destinazione di **Esplora i progetti**.

Le immagini sono risolte dall’adapter in URL HTTPS del CDN Sanity, testo alternativo e didascalia. Le pagine non leggono riferimenti o metadati CMS. La homepage usa la bio breve e i social selezionati nel profilo, senza duplicare il curriculum o i recapiti personali. Email e telefono sono facoltativi e il profilo attuale li omette interamente; `isPublic` governa solo la visualizzazione di un recapito presente, non l’accesso al dataset pubblico.

L’archivio non include ricerca o filtri. Le schede condivise con la homepage mostrano la prima immagine della galleria, il tag della categoria con l’asterisco condiviso con il marchio e al massimo tre tecnologie. Sono cliccabili su tutta la superficie tramite un solo collegamento accessibile; la copertina apre il progetto e non il visualizzatore. Colore di bordo, tag e illustrazione provengono dalla categoria; il testo del tag comunica la categoria anche senza distinguere i colori. La griglia mantiene due colonne su desktop e una su mobile, senza raggruppare o riordinare per categoria. I collegamenti seguono una regola condivisa: rosa verso un’altra pagina del sito, verde verso una sezione della stessa pagina, giallo verso servizi esterni; hover e focus usano un evidenziatore azzurro pastello. I pulsanti di navigazione usano gli stessi colori come fondo. Il dettaglio presenta una copertina grande, il confronto prima/dopo e un unico indice espandibile «In questa pagina» che segue l’ordine del contenuto: primo capitolo, «Prima e dopo» quando presente e capitoli successivi. Titoli e ordine dei capitoli provengono dal CMS; l’indice compare da due destinazioni, senza un doppio rimando al racconto. Il racconto illustrato segue il percorso editoriale: ogni sezione inserisce le schermate pertinenti fra i paragrafi. Il testo è scuro, i titoli alternano verde e rosso; su desktop le immagini si alternano a tutta larghezza o con testo che scorre intorno, su mobile seguono l’ordine di lettura. I progetti senza sezioni usano descrizione semplice e galleria. Nelle pagine di dettaglio il componente immagini condiviso apre le foto in un solo visualizzatore sopra la pagina, con zoom, chiusura tramite pulsante/Esc/sfondo e ripristino di posizione e focus. Lo stack completo resta nella sezione espandibile «Strumenti e dettagli». Il primo elemento della galleria è la copertina e non viene ripetuto nella sezione delle schermate. Senza immagini rimane l’illustrazione; i campi assenti non generano sezioni o ancore vuote. Il ritorno all’elenco resta disponibile, senza progetti suggeriti.

Le [convenzioni dei collegamenti](docs/collegamenti.md) documentano colori, hover/focus ed esempi editoriali. Nei paragrafi di Descrizione semplice e Racconto illustrato sono supportati i link Markdown inline, come `[Curriculum](/cv/)` e `[GitHub](https://github.com/)`; i link esterni richiedono un dominio autorizzato in `PORTFOLIO_LINK_HOSTS`. Titoli e riepiloghi restano testo semplice; le schede mantengono un unico link al progetto.

Nel pannello Progetti, il campo «Racconto illustrato» contiene sezioni riordinabili con titolo, testo e immagini. Il racconto resta interamente nel CMS e le immagini possono accompagnare le scelte che illustrano. Inserire alt e didascalia, scegliere la copertina come primo elemento della galleria e le due immagini del confronto. Il riepilogo serve anche alle schede e ai metadati. Anteprima e pubblicazione rimangono passaggi distinti; modificare lo schema richiede anche aggiornare lo Studio.

Le competenze sono elencate per nome, su righe uniformi, senza note di livello che cambiano l’altezza delle singole voci; i livelli restano conservati nel CMS. Il titolo contatti corrente è «Mi trovi anche qui» e resta modificabile dal profilo.

Il pulsante **Esporta CV in PDF** apre la stampa di un documento A4 dedicato: nome e recapiti pubblici, profilo breve, esperienze, formazione, certificazioni, competenze e lingue. Selezionare **Salva come PDF** nel dialogo del browser. Il documento usa una colonna e una tipografia sobria, con una linea sottile e piccoli indicatori per esperienze e formazione, date distinte, separatori di sezione e competenze allineate per categoria; non include la navigazione, le schede o la bio estesa della pagina web. Titoli ed esperienze hanno regole di impaginazione per evitare separazioni: una voce che non entra passa alla pagina successiva, mentre una voce più lunga di un foglio può continuare senza tagli. Il titolo proposto al browser è «Nome Cognome - Curriculum vitae». Dati e ordine restano quelli del CMS, inclusa la visibilità dei recapiti; non viene mantenuto un PDF statico separato.

I documenti dei vecchi tipi restano nel dataset, ma non sono letti dalle pagine né esposti nello Studio corrente. Non sono previste conversioni o retrocompatibilità.

La distanza prima del footer usa `--space-page`; le introduzioni testuali usano sopra `--space-page-start`, ridotto di un quadretto per compensare lo spazio visivo del primo testo allineato alla carta. I dettagli progetto mantengono `--space-page` ai due estremi. Il testo esposto sullo sfondo a quadretti usa una griglia condivisa: il passo è `--paper-step`, l’interlinea occupa un numero intero di quadretti e lo script `paper-grid` allinea la prima baseline alla carta. L’allineamento si aggiorna al ridimensionamento, al caricamento di font e immagini e all’apertura degli indici. Schede e pulsanti con fondo proprio conservano la loro tipografia. La stampa usa gli stili dedicati senza quadretti o correzioni; senza JavaScript il sito resta leggibile con l’interlinea originale.

La homepage e la revisione CMS/categorie del 9 dicembre sono approvate. I test verificano bio breve, selezione featured e ordine editoriale, immagine opzionale, alt/didascalia, riferimenti non risolti, URL invalidi, metadati, stati vuoti ed errori. La verifica browser copre layout responsive, tastiera, focus e collegamenti; le immagini e i contenuti editoriali provengono da Sanity. Le prove non costituiscono una certificazione completa WCAG o cross-browser.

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

GitHub Actions richiede il dominio nelle impostazioni Pages, senza file `CNAME`. Il codice include `robots.txt`, sitemap XML dei progetti pubblicati, 404 personalizzata con `noindex`, favicon e immagine social. Privacy e licenze sono collegate nel footer. Il favicon si imposta in **Impostazioni del sito → Favicon**, caricando un PNG quadrato di almeno 64×64px oppure un SVG quadrato. Il layout lo usa in tutte le route, inclusa la 404; senza asset resta l’icona locale. Le modifiche salvate in bozza appaiono nell’anteprima, quelle pubblicate entrano nel sito al successivo deploy. Il recapito privacy e i testi delle informative vengono dallo stesso pannello in Sanity; i social vengono dal profilo e sono mostrati in homepage e nel CV, senza incorporamenti o tracciamento. Privacy o crediti incompleti restano in bozza, con `noindex` ed esclusione dalla sitemap; `check:build` blocca il rilascio. `src/config/publication.ts` conserva solo percorsi e impostazioni tecniche. Non sono presenti analytics o tracker; nessun banner di consenso è aggiunto per questa configurazione.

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

Per rilasciare modifiche agli schemi CMS, dopo approvazione e verifiche aggiornare lo Studio online e pubblicare i documenti editoriali approvati: prima le categorie, poi il progetto che le usa, impostazioni, profilo e CV. Gli host dei social effettivi devono comparire in `PORTFOLIO_LINK_HOSTS` anche nelle variabili Actions. I riferimenti di bozza a categorie non pubblicate usano il meccanismo Sanity di rafforzamento in pubblicazione. Non rilasciare il codice prima di avere le impostazioni pubblicate complete. Salvare la bozza non aggiorna il sito online.
