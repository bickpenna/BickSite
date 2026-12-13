# Pipeline e pubblicazione

Il sito statico viene distribuito da GitHub Actions su [bickpenna.com](https://bickpenna.com/). Lo Studio è un'applicazione separata ospitata su Sanity. Codice, documenti editoriali e distribuzione hanno cicli distinti.

## Branch e revisioni

Aprire ogni intervento da `develop` aggiornato e proporre una PR verso `develop`. L'integrazione usa squash merge dopo pipeline locale completa, Quality Gate sugli stessi sorgenti e CI della PR sulla revisione proposta. Un controllo obbligatorio fallito, saltato o incompleto blocca commit e push.

`main` rappresenta la versione di pubblicazione. La promozione avviene con PR da `develop` della stessa repository, dopo una richiesta esplicita di rilascio. Il workflow rifiuta PR verso `main` provenienti da altri branch o repository.

Prima dei controlli, preparare l'anteprima e attendere l'approvazione del risultato, salvo richiesta esplicita di anticiparli. Se una correzione cambia funzionalità o aspetto approvati, sottoporla nuovamente prima di riprendere la pipeline. Riferire il report alla stessa revisione o impronta di sorgenti, lockfile e configurazione effettivamente consegnati.

## Job GitHub Actions

Il workflow `.github/workflows/ci.yml`, **Verifica e pubblicazione**, risponde a PR, push su `develop`/`main` e avvio manuale.

| Job | Operazioni |
| --- | --- |
| **Verifiche Astro** | Installazione da lockfile, test, copertura, tipi, build dei contenuti pubblicati, verifica dell'HTML e audit produzione |
| **Verifiche Studio Sanity** | Installazione separata, tipi, estrazione schema, build e audit produzione |
| **Quality Gate Sonar** | Analisi dei sorgenti proposti con LCOV prodotto dal job Astro e attesa del gate |
| **Pubblica su Pages** | Solo push/avvio manuale su `main`, dopo i tre job; distribuzione dell'artefatto già verificato |

Entrambi i pacchetti usano Node da `.nvmrc` e `npm ci --ignore-scripts`. I [comandi locali](../README.md#verifiche-e-build) rispecchiano i job. `check:build` deve leggere la build appena generata; non riutilizzare una vecchia `dist/` come prova della nuova revisione.

### Configurazione necessaria

- Variabili Actions frontend: `SANITY_PROJECT_ID`, `SANITY_DATASET`, `PORTFOLIO_LINK_HOSTS`. Test con `PORTFOLIO_SOURCE=local`; build e verifica HTML con `PORTFOLIO_SOURCE=sanity` sui documenti pubblicati. Il dataset pubblico non richiede token di lettura.
- Job Studio: `SANITY_STUDIO_PROJECT_ID=bicktest`, `SANITY_STUDIO_DATASET=production` e `SANITY_CLI_TELEMETRY_DISABLED=1`. Questa configurazione sintetica verifica il pacchetto senza scrivere sul CMS.
- Sonar: variabili `SONAR_ORGANIZATION`, `SONAR_PROJECT_KEY` e secret `SONAR_TOKEN`. Per l'analisi locale occorrono anche SonarScanner CLI e `SONAR_HOST_URL`.
- Pages: sorgente **GitHub Actions**, ambiente `github-pages` e permessi Pages/ID token del job di distribuzione. Il dominio viene gestito nelle impostazioni Pages, senza file `CNAME`.

Sonar analizza `src`, `scripts` e i workflow; i test sono in `tests`. V8 riguarda JS/MJS/TS di `src`, non componenti Astro o CSS. Il gate deve riguardare gli stessi sorgenti testati e il relativo LCOV; leggere tutte le condizioni, comprese copertura e duplicazione del nuovo codice. Lo Studio mantiene tipi, schema, build e audit propri.

Lo Studio fissa override mirati per `js-yaml`, `smol-toml`, `tar`, `ws` e `minimatch` nella toolchain CLI. Rivalutare compatibilità e audit quando Sanity aggiorna i vincoli, in particolare per le major imposte a `tar` e `minimatch`.

## Aggiornamenti editoriali e schemi

Pubblicare un documento in Sanity non avvia automaticamente Pages. Per un aggiornamento dei soli contenuti, dopo l'approvazione pubblicare nello Studio e avviare manualmente **Verifica e pubblicazione** sul branch `main`. La build legge soltanto documenti pubblicati; una bozza non aggiorna il sito.

Quando cambia uno schema, verificare dati pubblicati, bozze, URL e riferimenti prima della modifica. Dopo approvazione e pipeline aggiornare lo Studio online e pubblicare i documenti editoriali necessari: categorie prima dei progetti che le referenziano, poi gli altri documenti interessati. Non rilasciare pagine dipendenti da impostazioni ancora incomplete. Gli host dei nuovi collegamenti devono essere ammessi anche nelle variabili Actions.

L'anteprima remota e il trigger automatico CMS→Pages non sono implementati. La [guida editoriale](gestione-contenuti.md) descrive i campi e il flusso di anteprima locale.

## Dominio

La configurazione del sito usa `https://bickpenna.com`, base `/` e slash finale. Per riconfigurare il dominio verificare prima la proprietà nelle impostazioni Pages dell'account GitHub con il TXT fornito, poi impostare `bickpenna.com` in **Settings → Pages → Custom domain** della repository.

Il dominio è gestito in Spaceship. Conservare i record della posta e il TXT di verifica; modificare soltanto record web in conflitto su `@`/`www`. Per gli indirizzi A di Pages e il CNAME di `www` seguire la [documentazione GitHub sul dominio personalizzato](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) e la [guida DNS Spaceship](https://www.spaceship.com/knowledgebase/dns-records-types/). Verificare anche eventuali record AAAA di altri hosting. Coordinare il cambio DNS con il deploy alla radice e abilitare **Enforce HTTPS** quando disponibile.

## Verifica del rilascio

Controllare che workflow e deployment riguardino la revisione proposta e abbiano esito positivo. Su `main`, verificare **Pubblica su Pages** e l'URL dell'ambiente `github-pages`, quindi provare:

- homepage, archivio, dettagli pubblicati, CV e stampa PDF;
- Privacy, Licenze e crediti, favicon, immagine social e risorse pubbliche;
- link interni e ancore, navigazione da tastiera e immagini;
- risposta 404, anche per percorsi annidati inesistenti;
- redirect HTTP→HTTPS, `www`→dominio principale e precedente URL GitHub Pages→dominio;
- `robots.txt` e `sitemap.xml`, senza anteprime o pagine informative incomplete.

L'invio della sitemap a Search Console è un'operazione distinta dal deploy e non garantisce l'indicizzazione. Dopo il rilascio riallineare `develop` ai sorgenti pubblicati e registrare revisione, PR, pipeline, gate e verifiche effettivamente svolte.
