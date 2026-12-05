# Analisi e architettura

## Descrizione attuale

Astro genera HTML statico per GitHub Pages al percorso `/BickSite/`. La route `src/pages/index.astro` richiede titolo e descrizione a `ContentProvider.getHome()`. Il modulo `src/content/provider.ts` sceglie l’adapter locale. L’adapter legge il JSON incluso nella repository, normalizza gli spazi e genera un errore per dati obbligatori assenti o vuoti. La pagina riutilizza i valori per contenuto e metadati, con l’escaping di Astro. Il futuro adapter CMS potrà implementare lo stesso contratto.

`Design/` raccoglie sistema visivo e prototipi di homepage, curriculum, elenco progetti, dettaglio e modulo. Il sito servito contiene soltanto la pagina tecnica iniziale. La scelta tra Keystatic, Sveltia CMS e Sanity resta aperta. Per l’invio delle richieste di progetto servirà scegliere un servizio o un endpoint che possa ricevere i dati da un sito statico.

Le PR di lavoro hanno come destinazione `develop`. La CI verifica che ogni PR verso `main` provenga da `develop` della stessa repository. Il ruleset GitHub richiede PR, conversazioni risolte, branch aggiornato e i due check emessi da GitHub Actions. Consente il lavoro individuale con zero approvazioni umane obbligatorie e impedisce force push e cancellazione dei branch. L’ambiente Pages accetta soltanto `main`.

I test white box esercitano normalizzazione e rifiuto degli input nel mapping. Un test black box legge dal provider selezionato e confronta il risultato con il contenuto atteso. Il controllo sull’HTML di build verifica titolo, descrizione, lingua, heading, paragrafo e canonical sul percorso pubblico. La copertura V8 comprende i moduli eseguibili JS, MJS e TS sotto `src/`. Le dichiarazioni di tipo, i template Astro e gli script di verifica sono fuori dalla metrica. Il controllo confronta il report LCOV con i moduli attesi. La build verifica l’integrazione fra adapter e pagina. La verifica grafica dei prototipi appartiene alla fase di implementazione delle pagine.

Sonar riceve `src/`, `scripts/`, `.github/workflows/`, i test e il report LCOV della medesima revisione. Il job attende l’esito del Quality Gate del progetto dedicato. Le condizioni su nuovo codice, inclusi problemi di manutenibilità, copertura e duplicazione, si configurano in SonarCloud. La configurazione del progetto e le condizioni effettive vanno verificate alla prima analisi. Le soglie V8 locali si applicano anche se il Quality Gate Sonar usa un perimetro diverso.

## Rendiconto degli interventi

### 5 dicembre 2026 · Avvio della repository

Creata la repository pubblica `bickpenna/BickSite` e collegata alla directory locale. I cinque prototipi e il sistema visivo esistenti sono conservati come riferimenti. Configurati il ruleset GitHub per `main` e `develop`, la sorgente Actions di Pages e il workflow locale di test, analisi e deploy. Aggiunti la homepage tecnica, il contratto del provider, l’adapter locale, i test e i controlli di build.

Il primo commit, la creazione dei riferimenti remoti dei branch e la prova completa di una PR dipendono dalla prima verifica SonarCloud. Al momento del bootstrap la repository remota è vuota. Nessuna PR o distribuzione eseguita.

Verifiche locali su Node 24.23.0: installazione pulita e prova del lockfile riuscite, 3 test passati, V8 al 100% su righe, rami e funzioni dei due moduli del provider. Astro check ha restituito zero errori e avvisi. Build statica e verifica DOM superate. Gli audit npm di produzione e completo hanno rilevato zero vulnerabilità. Verificati via API il ruleset attivo su entrambi i nomi di branch e la restrizione di Pages a main. Il Quality Gate e i check ospitati su GitHub restano da eseguire.

Impronta SHA-256 del perimetro verificato: `7141c8360329b51cfe6a549e2b90a9a40395beceb54dcd2747cda806c5809b9e`. Comprende i file in `src/`, `tests/`, `scripts/`, `.github/workflows/`, manifest e lockfile npm, configurazioni Astro, TypeScript, Node e Sonar. Il digest usa, per ogni percorso relativo in ordine lessicografico, il nome UTF-8 seguito da NUL e dal digest SHA-256 binario del file.

### 5 dicembre 2026 · Collegamento SonarCloud e prima CI

Il progetto `bickpenna_BickSite` dell’organizzazione `bickpenna` è associato a GitHub e usa l’analisi da CI. Il token è stato verificato in locale e le due variabili pubbliche sono configurate su GitHub Actions. Il gate `Sonar way` richiede rating A su affidabilità, sicurezza e manutenibilità del nuovo codice, copertura almeno all’80%, duplicazione al massimo al 3% e revisione del 100% degli hotspot. La CI verifica anche le soglie V8 del progetto.

Il commit iniziale `bf096f2` raccoglie la base Astro, il provider locale, le verifiche e il design. Nella copia Git isolata l’installazione pulita, i 3 test, le soglie V8, il controllo dei tipi, la build, il controllo HTML e gli audit sono passati su questa revisione. L’analisi Sonar `3124e5ae-ef07-41f9-b05d-d1912e880eed` ha superato tutte e sei le condizioni, con copertura del nuovo codice al 100%, duplicazione allo 0% e zero problemi rilevati. Il commit iniziale su main precede l’attivazione del workflow di distribuzione.

Il branch `feat/repository-ci` introduce il workflow per integrare i controlli in `develop`. L’analisi include anche il workflow GitHub e installa le dipendenze del lockfile per risolvere la configurazione TypeScript. La prima scansione esplorativa di develop è stata sostituita con autorizzazione dell’utente per classificare il branch come permanente in SonarCloud.

Il workflow installa tramite `npm ci --ignore-scripts`. La pipeline locale verifica anche questa modalità, che soddisfa la regola Sonar githubactions:S6505.

Verifica finale della prima CI sulla copia isolata `f3693b8`, con impronta dei sorgenti `13735fa59d1a34f32bde6ce66e9fe669d22a7a3f52d55e47b24a6e35a95fd7dd`. I sorgenti locali coincidono con quelli verificati. Tutti i comandi locali sono passati, inclusa l’installazione con script disabilitati. Il Quality Gate del feature branch rispetto a develop è passato dopo la correzione di S6505. Main e develop sono presenti su GitHub sul commit iniziale verificato. L’integrazione del workflow passa dalla PR verso develop. La promozione su main e la prima distribuzione richiedono la successiva richiesta di rilascio.
