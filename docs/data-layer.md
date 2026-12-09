# Dominio portfolio e adapter

La fase 1 definisce dati, validazione e accesso al CMS. Homepage, Progetti, dettagli e CV usano questo contratto; la homepage completa il collegamento del frontend al dominio. Il codice in `src/domain/` non importa Astro, Sanity, variabili d’ambiente o rete. Entrambi gli adapter implementano `PortfolioRepository`, anche chiamato `ContentAdapter`.

## Struttura

| Percorso | Responsabilità |
| --- | --- |
| `src/domain/models.ts` | Profile, Resume, Project, SiteSettings, categorie, immagini e contatti |
| `src/domain/repository.ts` | Contratto asincrono condiviso dai consumatori |
| `src/domain/validation.ts` | Regole pure per testi, date parziali, periodi, URL e slug |
| `src/domain/site-settings.ts` | Validazione di colori, categorie, informative, URL ammessi ed email privacy |
| `src/domain/normalize.ts` | Validazione del modello e selezione esplicita dei campi di dominio |
| `src/adapters/sanity/queries.ts` | Proiezioni GROQ esplicite e risoluzione degli asset |
| `src/adapters/sanity/mapping.ts` | Conversione dei risultati unknown in modelli normalizzati |
| `src/adapters/sanity/policy.ts` | Host immagini predefinito del solo adapter Sanity |
| `src/adapters/sanity/SanityAdapter.ts` | Query tramite client iniettato e applicazione dei mapper |
| `src/adapters/in-memory/InMemoryAdapter.ts` | Dati offline validati e restituiti come copie indipendenti |
| `studio/sanity/schemas/` | Schemi Sanity e validatori condivisi con il dominio |
| `tests/domain/` | Fixture sintetiche, test di normalizzazione, mapping e contratto dei repository |
| `tsconfig.domain.json` | Controllo indipendente dal compilatore Astro, esteso ai test |

## Contratto dei dati

`getSiteSettings()`, `getProfile()` e `getResume()` restituiscono il documento oppure `null`. `getProjects()` restituisce un elenco, anche vuoto, nell’ordine editoriale. `getProject(slug)` restituisce il progetto oppure `null`. Dati malformati generano `TypeError`; gli errori del client vengono propagati. Non esiste un ripiego automatico dai dati Sanity alle fixture.

Il modello usa `id` come identità stabile del progetto, compilata nello schema e distinta sia da `_id` sia dallo slug modificabile. L’elenco rifiuta ID o slug duplicati. La ricerca del dettaglio usa un parametro GROQ dopo la validazione dello slug, controlla due possibili corrispondenze e rifiuta risultati ambigui o incoerenti. I recapiti email e telefono sono facoltativi: il modello normalizzato conserva sempre `contacts`, anche come oggetto vuoto, senza richiedere valori personali o segnaposto. Un recapito presente mantiene la validazione del valore. Il contratto non espone `_id`, `_rev`, `_type`, `_key`, `_ref` né altri campi estranei, anche negli oggetti annidati.

I testi sono ripuliti dagli spazi ai bordi. Quelli obbligatori devono essere non vuoti. I testi opzionali null, undefined o vuoti vengono omessi; non si aggiungono proprietà con valore undefined. Gli array mancanti o null diventano array vuoti; gli elementi malformati fanno fallire la normalizzazione. `description` resta assente quando non fornita e conserva `[]` quando esplicitamente vuota. `fullBio` e `description` sono paragrafi di testo semplice, rappresentati nello Studio come array di testi: non trasportano Portable Text o HTML.

Le date accettano solo `YYYY` e `YYYY-MM`, dal 0001 al 9999, e conservano tale precisione. Il mese deve essere compreso fra 01 e 12. Il confronto dei periodi usa la precisione comune: `2024-12 → 2024` è possibile, `2025 → 2024` è un errore. `isCurrent` è esplicito, non viene dedotto dall’assenza di `endDate`, e non può essere true insieme a una data finale. Entrambe le date possono mancare; `periodLabel` resta un override facoltativo per attività ricorrenti. Gli anni di progetti e certificazioni accettano solo `YYYY`.

`isCurrent`, `featured` del progetto e `isPublic` dei contatti mancanti diventano false; `featured` opzionale di social e competenze resta assente. I valori booleani non accettano coercizioni da stringhe o numeri. `tags` e `stack` sono elenchi distinti. Le strutture `links` e `gallery` sono sempre presenti. Il confronto prima/dopo viene omesso se non contiene immagini disponibili.

Profile può includere una image facoltativa con lo stesso modello PortfolioImage dei progetti. La homepage usa firstName/lastName e shortBio del profilo; non introduce un secondo documento con bio o riferimenti duplicati. La homepage mostra al massimo i primi tre progetti con featured=true, nell’ordine restituito da getProjects; il repository e l’archivio conservano l’elenco completo. HOME_PROJECT_LIMIT in src/config/portfolio.ts condivide il limite con lo schema Studio, che valida la selezione rispetto agli altri progetti usando la prospettiva drafts. La home applica il limite anche a dati preesistenti eccedenti o a modifiche concorrenti. “Esplora i progetti” apre /progetti/. Il mapper Sanity risolve `asset->url` anche per l’immagine del profilo. Un’immagine o un asset assente, eliminato o non risolto viene omesso dal profilo, dalla galleria e dal confronto; un asset con URL presente deve avere URL valido e testo alternativo non vuoto. Le immagini esposte contengono solo `url`, `alt` e l’eventuale `caption`. Il dominio non genera srcset, dimensioni responsive o markup: l’adattamento alla UI appartiene a src/presentation/portfolio.ts e al componente ContentImage.

## Composizione

Il punto di composizione sceglie la sorgente e configura il client. createPortfolioRepository accetta un ambiente tipizzato e una factory del client iniettabile; portfolioPreview calcola la modalità, mentre getPortfolioRepository usa l’ambiente Astro. Questa separazione consente prove dirette senza rete o framework. Il dominio e i consumatori dipendono solo dal contratto. Esempio di modulo server:

```ts
import { createClient } from '@sanity/client';
import type { PortfolioRepository } from './src/domain/repository.ts';
import { SanityAdapter } from './src/adapters/sanity/SanityAdapter.ts';
import { InMemoryAdapter } from './src/adapters/in-memory/InMemoryAdapter.ts';

const policy = {
  linkHosts: ['example.test', 'github.com'],
  imageHosts: ['cdn.sanity.io'],
};

const client = createClient({
  projectId: 'yourproject',
  dataset: 'production',
  apiVersion: '2026-03-01',
  perspective: 'published',
  useCdn: false,
});

const online: PortfolioRepository = new SanityAdapter(client, policy);
const offline: PortfolioRepository = new InMemoryAdapter({}, policy);
```

`InMemoryAdapter` accetta opzionalmente `{ profile, resume, projects }` tipizzato come `PortfolioData`; valida e copia i dati in ingresso e restituisce nuove copie a ogni chiamata. Le fixture complete sono in `tests/domain/fixtures.ts`, fuori dal contenuto pubblicabile. Il client iniettato in SanityAdapter deve implementare soltanto `fetch(query, params?): Promise<unknown>`; i test controllano anche la compatibilità TypeScript con la versione installata di `@sanity/client`.

Gli host ammessi sono esatti, in minuscolo e senza schema: non abilitano automaticamente sottodomini. Il dominio e InMemoryAdapter hanno liste predefinite vuote; SanityAdapter e i suoi mapper ammettono per impostazione predefinita solo immagini su `cdn.sanity.io`, configurato nel solo adapter. Aggiungere deliberatamente i domini dei siti, delle demo, dei repository e dei social effettivamente usati. Gli URL richiedono HTTPS, senza credenziali o porte diverse dalla porta HTTPS ordinaria. Lo Studio verifica HTTPS e assenza di credenziali; l’allowlist appartiene alla composizione dell’applicazione e viene applicata dall’adapter. Una modifica alla policy in ingresso non modifica un SanityAdapter già creato.

I contatti mantengono il valore insieme a `isPublic`: il flag serve alla selezione dei contenuti da mostrare, non impone un controllo di accesso al dataset. Non salvare segreti in un dataset pubblico né serializzare indiscriminatamente il profilo nei futuri componenti client. Token, scelta della prospettiva e variabili d’ambiente restano responsabilità del modulo server che configura il client.

## Studio e compatibilità

I nuovi tipi documento sono `portfolioProfile`, `portfolioResume` e `portfolioProject`. I primi due sono singleton con gli omonimi ID fissi. Gli oggetti riusabili hanno prefisso `portfolio`, così non collidono con gli schemi legacy. Le regole di date, periodi, slug e testi riusano le funzioni pure del dominio. I gruppi del curriculum sono separati, compreso volontariato e Servizio Civile. Gli schemi includono ID stabile, demo, confronto prima/dopo e galleria dei progetti.

Lo Studio espone soltanto **Profilo e homepage**, **Curriculum** e **Progetti**. Il campo Immagine della homepage usa portfolioImage e richiede alt quando si seleziona un asset; caption rimane facoltativa. I vecchi schemi home/profile/project e il provider precedente sono rimossi dal codice perché tutte le route usano ora il repository. Prima della rimozione sono verificati 4 pubblicati e 1 bozza legacy, 3 bozze del nuovo dominio e nessun nuovo documento che referenzi i precedenti. Nessun documento remoto è eliminato o convertito; la pubblicazione rimane distinta.

## Verifiche

Usare Node 24 della versione indicata in `.nvmrc`. Non sono aggiunte dipendenze o modificati lockfile.

| Comando | Perimetro |
| --- | --- |
| `npm run test:domain` | Unit test offline del nuovo dominio, adapter e regole condivise dello Studio |
| `npm test` | Unit test del dominio e rendering delle route correnti con dati controllati |
| `npm run test:coverage` | V8 su tutti i moduli JS/MJS/TS di src, LCOV in `coverage/lcov.info`, soglie 95% righe / 90% rami / 100% funzioni e presenza dei moduli attesi |
| `npm run check:domain` | strict, exactOptionalPropertyTypes, noUncheckedIndexedAccess e compatibilità delle importazioni TypeScript eseguibili da Node |
| `npm run check` | Astro check seguito dal controllo dedicato del dominio |
| `npm --prefix studio run check` | Tipi dello Studio e schemi registrati |
| `SANITY_STUDIO_PROJECT_ID=bicktest SANITY_STUDIO_DATASET=production SANITY_CLI_TELEMETRY_DISABLED=1 npm --prefix studio run check:schema` | Compilazione ed estrazione locale dello schema con configurazione sintetica |

I test white box esercitano rami e limiti dei validatori; i test black box verificano risultati completi, lo stesso contratto su entrambi gli adapter, assenze, duplicati, isolamento delle copie, errori del client e recupero. Il trasporto Sanity è simulato: le prove non certificano la disponibilità di un dataset reale né l’esecuzione delle query nel servizio remoto. V8 misura i moduli eseguibili; per le sole interfacce di `models.ts` e `repository.ts` il compilatore di Node può attribuire righe a dichiarazioni e commenti cancellati, senza significato di copertura funzionale. Gli schemi dello Studio e i template Astro restano fuori dalla percentuale V8; si verificano rispettivamente con tipi/compilazione e con i test di rendering delle route correnti. La compilazione dello schema non è una pubblicazione o una migrazione di contenuti.

Riferimenti di implementazione: [proiezioni e dereferenziazione GROQ](https://www.sanity.io/docs/content-lake/how-queries-work), [validazione Studio](https://www.sanity.io/docs/studio/validation).

## Composizione del frontend

`src/content/portfolio-repository.ts` sceglie InMemoryAdapter o SanityAdapter. Le route e i componenti non importano il client Sanity e non leggono documenti grezzi. `PORTFOLIO_SOURCE=local` restituisce dati vuoti; `sanity` legge i nuovi documenti pubblicati. Solo in sviluppo PORTFOLIO_PREVIEW_DRAFTS=true abilita la prospettiva drafts e richiede un token Viewer server; le build ignorano il flag. Il flag PORTFOLIO_DEMO, applicabile solo in sviluppo, carica dinamicamente le fixture sintetiche esplicitamente autorizzate dall’utente. L’anteprima reale tiene questo flag disattivato e legge le bozze del CMS, senza copiare il CV nei sorgenti. Nessun errore CMS attiva un ripiego sulla demo. Le build ignorano il flag dimostrativo.

`src/presentation/portfolio.ts` prepara le props della scheda e delle immagini e la rappresentazione delle date; `src/config/portfolio.ts` raccoglie i testi delle nuove pagine. La scheda e il componente immagini condivisi dipendono da props di presentazione, senza formati CMS. La homepage riusa ProjectList e ProjectCard con h3 sotto il titolo della sezione; l’archivio usa h2 per le schede. HomeIntroduction riusa ContentImage con caricamento prioritario, alt e didascalia, fullSize e zoomable=false: immagine statica senza link o invito all’apertura. Il riquadro quadrato e la minore imbottitura mostrano il simbolo più grande, senza tagliare il contenuto. Sotto o a 60rem l’intera figura è nascosta e la presentazione torna su una sola colonna. Senza immagine il layout resta su una colonna, senza immagine fittizia. Tutte le schede mantengono la stessa griglia, con due colonne desktop e una mobile anche in homepage. L’intera scheda apre il dettaglio; la copertina non apre un visualizzatore separato. Tutte le pagine usano PortfolioLayout e stili limitati alla classe portfolio-shell.

L’archivio viene reso interamente dal server, senza ricerca o filtri per categoria. I dettagli mantengono il ritorno all’elenco e non mostrano collegamenti ad altri progetti. Queste pagine sono consultabili anche senza JavaScript. Il CV stampa solo il contenuto già reso, con contatti pubblici; il profilo completo non viene serializzato in uno script o in un componente client. Le prove del precedente intervento Progetti/CV hanno verificato le interazioni di navigazione da tastiera, il comando di stampa, gli stili print e la generazione PDF, con Edge headless isolato a 320/390/768/1440px. Le prove non certificano la compatibilità fra browser né tutti i requisiti WCAG.

Nel server di sviluppo il dettaglio progetto viene reso su richiesta e legge il repository corrente, anche per nuovi slug o contenuti rimossi; la build mantiene getStaticPaths e output statico. Le anteprime demo o bozze hanno avviso esplicito e noindex. Email e telefono possono essere omessi interamente; il profilo corrente non li contiene, secondo la scelta dell’utente. Riferimento: [prospettive draft e published](https://www.sanity.io/docs/content-lake/perspectives).

La homepage è approvata su feat/homepage-domain. Le prove correnti comprendono mapping/normalizzazione e isolamento delle copie anche per l’immagine del profilo, rendering della breve bio, selezione featured/ordine, immagini/alt/didascalie, stati vuoti/errori e metadati. Test, TypeScript, coverage con presenza dei moduli, build/HTML, schema/build Studio e audit sono eseguiti dopo l’approvazione. Le prove Edge isolate coprono la homepage reale senza immagine e una build con client CMS simulato e immagine caricata tramite risposta controllata a 320/390/768/1440px, con tastiera, focus e percorsi. Nessuna immagine è caricata o pubblicata su Sanity durante i controlli; l’asset definitivo resta da scegliere nello Studio. Gli esiti e l’impronta dell’analisi corrente sono nel rendiconto locale.


## Racconto illustrato dei progetti

Project può contenere story, una lista ordinata di ProjectStorySection: titolo, paragraphs e immagini normalizzate. Le sezioni non espongono chiavi CMS, tipi o riferimenti; SanityAdapter proietta e dereferenzia anche gli asset annidati, omette immagini mancanti ed esegue le stesse validazioni del dominio. InMemoryAdapter usa la medesima forma normalizzata e snapshot isolati. La descrizione semplice rimane facoltativa per i progetti senza racconto strutturato.

Il componente ProjectStory inserisce le immagini dopo il paragrafo introduttivo della stessa sezione, senza dedurre associazioni dal contenuto del testo. Su desktop alterna figure a tutta larghezza e figure attorno alle quali scorre il testo; su mobile mantiene una colonna. I paragrafi restano scuri e gli accenti dei capitoli alternano i colori del tema. Il confronto rimane un dato del progetto. ContentImage è l’unico punto di apertura delle foto, con un ImageViewer per documento e controller indipendente da Astro in src/scripts/image-viewer.ts: finestra modale nativa, zoom, chiusura, recupero della posizione e del focus. Le pagine restano consultabili senza JavaScript e il link dell’immagine resta un collegamento ordinario come fallback.

I test della revisione riguardano sezioni vuote e invalide, asset mancanti, metadati rimossi, stesso contratto fra adapter, isolamento delle copie, ordine di testo e immagini nel rendering e controllo del visualizzatore con DOM simulato. Le prove browser comprendono home, archivio, CV e dettaglio a 320, 390, 768 e 1440 pixel, apertura e caricamento dell’immagine, zoom, chiusura, focus nella finestra modale e ripristino dello scroll e del focus sul collegamento originale. V8 misura i moduli TypeScript; rendering, CSS e dialogo nativo sono verificati separatamente. Queste prove non costituiscono una certificazione completa WCAG o cross-browser.


## Revisione CMS, categorie e contatti · 9 dicembre 2026

SiteSettings viene dal singleton portfolioSiteSettings: email privacy, data editoriale e due InformationPage con titolo, descrizione e sezioni ordinate di testo semplice e collegamenti. Il repository restituisce null per documento assente e propaga errori di dati o trasporto. Le informative non hanno contenuti editoriali di ripiego nel codice: in assenza dei dati mostrano uno stato di preparazione, noindex e nessuna voce in sitemap. Check:build richiede recapito privacy e pagine complete. Gli URL informativi ammettono solo HTTPS su host espliciti e i quattro percorsi di licenza effettivamente serviti; credenziali, protocolli diversi e percorsi arbitrari sono rifiutati.

Profile.contactsTitle è il titolo condiviso dei contatti. SocialLinks mostra gli stessi social CMS in homepage (featured=true) e nel CV (tutti), mantenendo l’ordine editoriale; nessun social nel footer. I collegamenti sono pulsanti con il solo nome della piattaforma, senza nickname o frecce; il valore handle resta nel CMS e nel modello. Le destinazioni social continuano a rispettare PORTFOLIO_LINK_HOSTS. L’email privacy è distinta da Profile.contacts.email e non abilita automaticamente altri recapiti.

Project.category è un riferimento a portfolioProjectCategory, risolto dall’adapter come ProjectCategory puro: id dallo slug, titolo e colore #RRGGBB. Metadati e riferimenti CMS non raggiungono il markup. Il colore viene validato prima di usarlo come variabile CSS; i badge hanno testo scuro su fondo tenue e nome esplicito, per non dipendere dal solo colore. Una categoria assente o non risolta viene omessa, con stile neutro; non si deduce una categoria da tags. Lo schema richiede una categoria per le nuove pubblicazioni. Creare/modificare categorie e colori avviene nello Studio senza intervenire nel codice. Progetti ordinati ancora dal campo numerico order, mai dal colore o dal nome categoria.

ProjectCard conserva un solo link il cui pseudo-elemento copre la scheda; ContentImage riceve zoomable=false per la copertina della card e riusa lo stesso markup immagine senza link annidati. I visualizzatori delle pagine di dettaglio e della foto homepage restano disponibili. I collegamenti usano SiteLink e classificazione automatica: rosa per un’altra pagina interna, verde per una sezione della pagina corrente, giallo per un servizio esterno. Hover/focus azzurro pastello, con accento della destinazione mantenuto; pulsanti con fondo del relativo colore. Regole ed esempi in [collegamenti.md](collegamenti.md). La griglia è condivisa e uniforme tra homepage e archivio.

Gli indici del CV e dei progetti riusano SectionLink con props targetId e label: collegamento nativo alla sezione, asterisco decorativo di BrandAsterisk nascosto alle tecnologie assistive e testo sempre sottolineato in verde, anche a riposo. Tipografia del corpo e altezza cliccabile minima di 44px sono condivise; hover e focus aggiungono un fondo azzurro pastello al testo, con contorno di focus visibile. Il CV conserva la griglia di due colonne, una sotto 32rem; il progetto dispone i link su righe flessibili. Nessun bordo o ombra sui singoli link. Resume.workTitle e volunteerTitle sono facoltativi ed editoriali. Le voci appartengono agli array scelti nel CMS: nessuna classificazione a runtime in base al ruolo. Nella bozza richiesta le prime tre voci del lavoro sono Servizio Civile, tutor e attività concorsuali/eventi; seguono Puok (2021), Coldiretti e CleanChem (2018). Le attività Logilux sono riunite in un solo punto 2025–2026; seguono Agenzia Hostess & Promoter 2024–2025 e Oronero 2024. Le mansioni sono aggiornate dalle indicazioni dell’utente per eventi, promozione GDO, pop-up store e Coldiretti. Lo scrutatore segue Banco Alimentare in volontariato e attività istituzionali, con periodo visualizzato “Attività periodica”. Date e chiavi delle voci restano conservate. Uno schema di soli titoli senza voci non fa apparire un CV vuoto come completo.

La revisione è in anteprima: bozze esistenti preservate con patch condizionate alla revisione, categorie nuove e impostazioni solo in bozza, pubblicati invariati. Per riferire una categoria non ancora pubblicata, la bozza usa _weak e _strengthenOnPublish come lo Studio; prima del rilascio pubblicare le categorie e rafforzare il riferimento tramite pubblicazione Sanity. Test scritti ma non eseguiti: normalizzazione/sicurezza, contratto adapter, rendering e stati vuoti; pipeline, browser QA e Sonar attendono approvazione. I risultati storici delle sezioni precedenti si riferiscono alla versione pubblicata e non verificano questi nuovi sorgenti.


Il titolo contatti corrente del profilo è “Mi trovi anche qui”. Le note skill.level restano nel CMS e nel modello ma non vengono visualizzate nel CV: il componente mostra solo i nomi, con allineamento alla baseline e spaziatura uniforme. I tag categoria sono esclusi dalla regola di sottolineatura del primo elemento dei metadati, evitando che la maggiore specificità ripristini evidenziatore rosa e testo blu. I crediti su immagini e progetti usano una formulazione generale sui materiali di terzi e non un riferimento al singolo caso studio attualmente presente; il contenuto è editoriale nel CMS, con ambito delle licenze coerente in NOTICE.md.


## Favicon dal CMS

SiteSettings.favicon è un oggetto puro URL/mimeType, senza riferimenti o metadati Sanity. La query dereferenzia favicon.asset e mapSiteSettings omette asset assenti o non risolti; quelli presenti richiedono HTTPS su un host immagini ammesso, senza credenziali/porte, e MIME PNG o SVG. InMemoryAdapter valida la stessa forma. Il campo image nello Studio accetta PNG/SVG, controlla il quadrato e la dimensione minima64px per i PNG. L’icona SVG precedente è caricata come asset e selezionata nelle sole impostazioni in bozza.

PortfolioLayout carica le impostazioni quando non sono fornite e rende un unico link rel=icon, con MIME coerente e sizes=any per SVG. InformationLayout riceve e passa le impostazioni già caricate dalle pagine informative, evitando una seconda lettura. 404 e tutte le altre route condividono la scelta; assenza dell’asset usa favicon.svg locale. Cambiando immagine Sanity cambia l’URL dell’asset, senza URL temporanei per aggirare la cache. Check:build controlla formato/origine e una sola scelta condivisa tra tutte le pagine. Test scritti per normalizzazione, mapping, isolamento e rendering con PNG/SVG/fallback; esecuzione ancora in attesa di approvazione.

## Asterisco condiviso · 9 dicembre 2026

BrandAsterisk è il simbolo decorativo condiviso da marchio e tag categoria, escluso dall’albero accessibile con aria-hidden. Nei tag prende il colore della categoria al posto del pallino; il nome resta esplicito. La favicon public/favicon.svg contiene il contorno vettoriale dello stesso glifo del font Permanent Marker, centrato su 64×64, ruotato come il marchio e rosso #dc2626 su fondo trasparente, senza font o risorse esterne. Attribuzione in NOTICE.md e licenza Apache 2.0 già distribuita. Il file è caricato come asset Sanity e selezionato nella sola bozza Impostazioni del sito; resta sostituibile dal CMS. Nessuna pubblicazione editoriale o del sito in questo intervento.

## Colori del testo CV · 9 dicembre 2026

Titoli delle singole voci di lavoro, volontariato, formazione e certificazioni in blu (per esempio Tutor e Corso di laurea); testi descrittivi, organizzazioni, competenze e livelli linguistici in nero. I titoli delle sezioni conservano i colori precedenti, le categorie di competenze sono verdi. Le regole sono circoscritte al curriculum, con collegamenti e accenti decorativi distinti. Nessun cambiamento ai dati CMS.

## Illustrazione homepage · 9 dicembre 2026

`public/branding/bickpenna-asterisco.svg` combina un grande asterisco rosso e la scritta Bickpenna nera sovrapposta, inclinata di −12° e più larga del simbolo. Contorni estratti dal font locale Permanent Marker, SVG trasparente640×640 con titolo/descrizione e senza font o risorse esterne; attribuzione in NOTICE.md. Asset scelto nel campo image della sola bozza profilo, con testo alternativo, al posto del solo asterisco. La favicon resta separata.

La variante `public/branding/asterisco.svg` conserva lo stesso contorno rosso640×640, senza il livello con la scritta. Entrambe le versioni sono salvate nella repository e nella libreria Sanity; l’immagine selezionata resta quella con scritta fino alla scelta dell’utente.

## Collegamenti inline nei paragrafi dei progetti

Il modello conserva string[] per description e story.paragraphs, senza migrazioni. InlineLinks interpreta soltanto `[testo](destinazione)` e rende testo escaped e SiteLink, senza HTML dinamico. Sono ammessi percorsi dalla radice, frammenti della pagina e URL HTTPS privi di credenziali/porte su host esatti autorizzati dalla configurazione; il dominio canonico è riconosciuto come interno. URL non ammessi o sintassi incompleta rimangono testo letterale. Nessun autolink, immagine Markdown o Markdown completo; riepiloghi e titoli restano testo semplice per preservare metadati e singolo link delle schede. Le istruzioni compaiono anche nelle descrizioni dei campi dello Studio locale. Test unitari e rendering verificano classificazione delle destinazioni, parser, sicurezza ed escaping.

L’indice dei progetti è composto da ProjectIndex: un unico pannello nativo details/summary «In questa pagina», chiuso inizialmente, con una lista che segue il contenuto. Con story: primo capitolo, confronto come seconda voce se presente, capitoli successivi. Nessun rimando generico al racconto duplicato e nessuna lista separata per il confronto. Senza story: descrizione semplice, confronto e galleria presenti. Pannello visibile da due destinazioni, senza conteggio delle voci nel titolo. Titoli/ordine derivano da Project.story e gli ID esistenti sono condivisi con ProjectStory tramite projectChapterId; nessuna modifica a modello, CMS o numerazione del racconto. Link SectionLink verdi con asterisco, due colonne desktop/una su mobile. Test rendering coprono ordine, escaping, destinazioni, confronto come seconda voce, chiusura iniziale e casi essenziali.
