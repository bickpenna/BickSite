# Guida di lavoro per progetti Astro

Questo file raccoglie le convenzioni da portare nella radice di ogni nuovo progetto Astro. Se la repository contiene anche `AGENTS.local.md`, leggerlo prima di intervenire e applicare le sue decisioni specifiche. Credenziali, destinazioni di deploy e autorizzazioni valgono soltanto per il progetto a cui si riferiscono.

## Prima di modificare

Leggere il README, gli script di `package.json`, i workflow CI e i sorgenti e test coinvolti. Controllare branch e modifiche con `git status --short --branch`. Preservare il lavoro già presente. Per scartare modifiche dell’utente o eseguire operazioni distruttive serve una richiesta esplicita.

## Appunti locali per riprendere il lavoro tra chat

Alla prima configurazione di ogni clone, aggiungere una sola riga `/.agenti/` al file indicato da `git rev-parse --git-path info/exclude`. Creare la cartella nascosta `.agenti/` nella radice e i due file seguenti se assenti. Verificare con `git check-ignore -v .agenti/da-fare.md .agenti/appunti.md`. Usare soltanto l’esclusione locale, lasciare la cartella fuori dal `.gitignore` e dai commit ed evitare aggiunte forzate.

- **`.agenti/da-fare.md`** raccoglie le attività in una checklist condivisa. L’utente può aggiungere voci liberamente. L’agente aggiorna le voci su cui ha lavorato e le spunta quando sono concluse. Per un’attività interrotta indica il prossimo passo concreto.
- **`.agenti/appunti.md`** raccoglie osservazioni dell’utente e dell’agente. Quando emerge un dettaglio utile alla prossima chat, annotare data, contesto e riferimento a file o branch. Per una verifica in sospeso indicare cosa è già stato provato e cosa resta da chiarire.

All’inizio di ogni chat leggere entrambi i file e gli eventuali appunti aggiuntivi pertinenti. Usarli per riprendere il contesto della richiesta corrente. Prima di chiudere una sessione aggiornare ciò che è cambiato, preservando gli appunti dell’utente e segnalando quando una nota precedente è superata. Per il rendiconto completo rimandare alla voce in `docs/analisi-e-architettura.md`. Tenere credenziali e dati riservati fuori dagli appunti.

## Struttura e riuso

| Percorso | Responsabilità |
| --- | --- |
| `src/pages/` | Definire le route, caricare i dati necessari e comporre le pagine. |
| `src/layouts/` | Condividere struttura del documento, metadati e navigazione. |
| `src/components/`, `src/styles/` | Raccogliere componenti di interfaccia e stili condivisi. |
| `src/content/` | Definire i tipi usati dalle pagine. Se c’è un CMS, concentrare query, validazione e mapping in un provider. |
| `src/config/`, `src/utils/`, `src/scripts/` | Tenere distinte configurazione, funzioni pure e interazioni nel browser. |
| `tests/`, `scripts/`, `docs/` | Raccogliere test automatici, comandi di verifica e documentazione. |

Creare le directory quando hanno contenuto. Aggiungere `shared/` quando più pacchetti usano davvero lo stesso codice. Uno Studio editoriale, se previsto, mantiene dipendenze, build e audit propri.

- Prima di aggiungere markup, logica o CSS, cercare chi svolge già la stessa funzione. Se una scheda compare in homepage e in un elenco, entrambi devono usare lo stesso componente Astro. Passare titolo, immagine e destinazione tramite props tipizzate, usare uno slot quando cambia il contenuto interno e generare gli elenchi dai dati.
- Tenere testi editoriali, URL ricorrenti e parametri di servizio nella rispettiva fonte dati o configurazione. Centralizzare colori, ombre, spaziature e tipografia in variabili CSS. Riutilizzare il componente immagini per dimensioni responsive, testo alternativo e caricamento differito dove appropriato.
- Estrarre la logica ripetuta di date, URL, paginazione e trasformazione in funzioni pure con test dedicati. Usare un adapter quando un servizio esterno ha un protocollo proprio. Implementare le integrazioni effettivamente adottate e mantenere semplice il codice specifico di una sola pagina.

## Sicurezza e dati

Trattare dati del CMS, parametri URL e input dei moduli come dati esterni. Validare protocolli e domini ammessi per i link esterni, richiedere HTTPS e rifiutare URL con credenziali. Prima di usare `set:html`, sanitizzare con una lista esplicita di elementi e attributi ammessi. Aggiungere script di terzi, iframe o tracker solo su richiesta esplicita e dopo averne valutato la privacy.

Tenere i valori segreti fuori da log, file pubblici e commit. Per configurare l’ambiente usare file di esempio con i soli nomi delle variabili. Prima di cambiare uno schema verificare dati pubblicati, bozze e compatibilità di URL e riferimenti. Una modifica locale o a una bozza richiede un’autorizzazione distinta per la pubblicazione.

## Strategia di test

- **Logica e regole di business.** Usare `node:test` per funzioni e trasformazioni. Per ogni comportamento nuovo o corretto estendere la suite pertinente con il caso ordinario, dati vuoti o invalidi e valori di confine. Per una correzione, riprodurre il difetto con un’asserzione sul risultato atteso.
- **Integrazione e interfaccia.** Verificare i contratti fra provider, componenti e pagine. Testare dal punto di vista del visitatore il rendering e le interazioni interessate, inclusi stati vuoti, errori e recupero. Usare dati di prova controllati. Per HTML e SEO verificare anche la build effettiva, inclusi link interni, metadati e percorsi pubblici.
- **Copertura.** Misurare con V8 e produrre LCOV sul perimetro dichiarato. Soglie minime di riferimento per il nuovo progetto: 95% righe, 90% rami, 100% funzioni. Far fallire il controllo anche quando un modulo previsto manca dal report. Per componenti Astro e CSS fuori misura, documentare i comportamenti verificati tramite rendering, DOM o browser.
- **Modifiche solo estetiche.** Preparare l’anteprima locale e attendere l’approvazione visiva prima di test, check, build, commit e push. Dopo l’approvazione riprendere la pipeline. Se cambiano anche accessibilità, dati o comportamento, concordare con l’utente il momento delle verifiche pertinenti.

## Branch, commit e pipeline

1. **Aprire il lavoro da `develop` aggiornato.** Creare un branch per intervento, per esempio `feat/article-card`, `fix/mobile-menu` o `refactor/content-provider`. `develop` raccoglie le modifiche integrate. `main` rappresenta la versione di pubblicazione.
2. **Allineare ambiente locale e CI.** Usare la stessa versione di Node (base del modello: Node 24), i lockfile e `npm ci` nei pacchetti coinvolti. Per modifiche alle dipendenze verificare i lockfile con `npm ci --dry-run` e rieseguire gli audit. Valutare compatibilità e impatto delle correzioni di sicurezza, documentando eventuali vulnerabilità ancora aperte.
3. **Prima di ogni commit e push eseguire i job completi della CI in locale.** Il gruppo frontend comprende `npm test`, `npm run test:coverage`, `npm run check`, `npm run build`, poi `npm run check:build` sull’output appena generato e `npm audit --omit=dev --audit-level=high`. Eseguire anche i job di build e audit degli altri pacchetti presenti. Nel nuovo repository predisporre gli script e i workflow corrispondenti e riportare i comandi effettivi nel README.
4. **Verificare il Quality Gate SonarQube sugli stessi sorgenti.** Usare il progetto Sonar dedicato e il report LCOV di quella verifica. Per misurare modifiche ancora da committare, se necessario preparare un commit di prova in una copia Git temporanea isolata e confrontarne l’impronta con quella dei sorgenti testati. Attendere l’analisi e leggere le singole condizioni, incluse copertura e duplicazione del nuovo codice rispetto al ramo di confronto. Riunire gli esiti di test, build, audit e Sonar in un report riferito alla stessa revisione o impronta. Un controllo obbligatorio fallito, saltato o incompleto blocca commit e push, anche per problemi preesistenti. Eseguire i controlli disponibili e riportare il blocco concreto. Mantenere soglie e perimetro di analisi.
5. **Preparare un commit verificabile.** Leggere i titoli recenti con `git log`, aggiungere esplicitamente i file pertinenti e controllare `git diff --cached --check`, `git diff --cached --stat` e il diff in staging. Se i sorgenti da consegnare cambiano, ripetere i controlli su quelli effettivi. Usare `tipo(ambito): descrizione` con ambito obbligatorio anche per i test e descrizione inglese all’imperativo, breve e senza punto finale. Esempio: `refactor(cards): reuse the article card in lists`.
6. **Integrare e pubblicare.** La pull request del feature branch ha come destinazione `develop`. Verificare la CI sulla revisione proposta. Promuovere `develop` su `main` solo su richiesta esplicita, dopo i controlli sulla versione da rilasciare. Verificare l’esito dell’eventuale deploy e riallineare `develop` a quanto pubblicato.

## README compatto

Scrivere il README al presente e aggiornare soltanto le sezioni interessate. Un nuovo collaboratore deve potere avviare e verificare il sito seguendo queste sezioni, nell’ordine.

1. Nome, scopo del sito e modalità di funzionamento in poche righe.
2. Avvio locale con prerequisiti, installazione, nomi delle variabili richieste e comando di sviluppo.
3. Struttura essenziale in una tabella percorso/responsabilità.
4. Verifiche e build in una tabella comando/scopo, con eventuali dipendenze esterne necessarie.
5. Pubblicazione con ramo, workflow e modalità per verificare l’esito. Aggiungere note operative o di licenza quando servono al progetto.

## Analisi, architettura e rendiconto

Creare `docs/analisi-e-architettura.md` all’avvio del progetto e aggiornarlo nello stesso intervento. Mantenere due parti nel documento.

- **Descrizione attuale.** Documentare architettura, flussi dati, responsabilità dei componenti, decisioni e loro motivazioni, pubblicazione e strategia di verifica. Distinguere i test white box sui rami interni dai test black box sui risultati osservabili. Specificare perimetro e limiti delle metriche. Verificare le affermazioni su codice, configurazione e test.
- **Rendiconto degli interventi.** Aggiungere una voce datata per ogni intervento, anche documentale. Registrare obiettivo, lavoro effettivamente svolto, componenti o file coinvolti, decisioni, verifiche con esito ed eventuali limiti o attività aperte. Annotare branch, commit, PR e deploy quando esistono. Separare le attività completate dalle proposte future.

Conservare il rendiconto nel documento tecnico e il riepilogo operativo nel README. Per i documenti locali usare `.git/info/exclude` ed evitare collegamenti dal README condiviso verso file esclusi. Alla consegna indicare modifiche, verifiche effettivamente eseguite e lavoro rimasto aperto.
