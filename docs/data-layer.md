# Dominio portfolio e adapter

La fase 1 definisce dati, validazione e accesso al CMS. La successiva fase frontend collega Progetti, dettagli e CV a questo contratto; la homepage viene affrontata per ultima. Il codice in `src/domain/` non importa Astro, Sanity, variabili d’ambiente o rete. Entrambi gli adapter implementano `PortfolioRepository`, anche chiamato `ContentAdapter`.

## Struttura

| Percorso | Responsabilità |
| --- | --- |
| `src/domain/models.ts` | Profile, Resume, Project, immagini, contatti e strutture del CV |
| `src/domain/repository.ts` | Contratto asincrono condiviso dai consumatori |
| `src/domain/validation.ts` | Regole pure per testi, date parziali, periodi, URL e slug |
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

`getProfile()` e `getResume()` restituiscono il documento oppure `null`. `getProjects()` restituisce un elenco, anche vuoto, nell’ordine editoriale. `getProject(slug)` restituisce il progetto oppure `null`. Dati malformati generano `TypeError`; gli errori del client vengono propagati. Non esiste un ripiego automatico dai dati Sanity alle fixture.

Il modello usa `id` come identità stabile del progetto, compilata nello schema e distinta sia da `_id` sia dallo slug modificabile. L’elenco rifiuta ID o slug duplicati. La ricerca del dettaglio usa un parametro GROQ dopo la validazione dello slug, controlla due possibili corrispondenze e rifiuta risultati ambigui o incoerenti. I recapiti email e telefono sono facoltativi: il modello normalizzato conserva sempre `contacts`, anche come oggetto vuoto, senza richiedere valori personali o segnaposto. Un recapito presente mantiene la validazione del valore. Il contratto non espone `_id`, `_rev`, `_type`, `_key`, `_ref` né altri campi estranei, anche negli oggetti annidati.

I testi sono ripuliti dagli spazi ai bordi. Quelli obbligatori devono essere non vuoti. I testi opzionali null, undefined o vuoti vengono omessi; non si aggiungono proprietà con valore undefined. Gli array mancanti o null diventano array vuoti; gli elementi malformati fanno fallire la normalizzazione. `description` resta assente quando non fornita e conserva `[]` quando esplicitamente vuota. `fullBio` e `description` sono paragrafi di testo semplice, rappresentati nello Studio come array di testi: non trasportano Portable Text o HTML.

Le date accettano solo `YYYY` e `YYYY-MM`, dal 0001 al 9999, e conservano tale precisione. Il mese deve essere compreso fra 01 e 12. Il confronto dei periodi usa la precisione comune: `2024-12 → 2024` è possibile, `2025 → 2024` è un errore. `isCurrent` è esplicito, non viene dedotto dall’assenza di `endDate`, e non può essere true insieme a una data finale. Entrambe le date possono mancare; `periodLabel` resta un override facoltativo per attività ricorrenti. Gli anni di progetti e certificazioni accettano solo `YYYY`.

`isCurrent`, `featured` del progetto e `isPublic` dei contatti mancanti diventano false; `featured` opzionale di social e competenze resta assente. I valori booleani non accettano coercizioni da stringhe o numeri. `tags` e `stack` sono elenchi distinti. Le strutture `links` e `gallery` sono sempre presenti. Il confronto prima/dopo viene omesso se non contiene immagini disponibili.

Il mapper Sanity risolve `asset->url`. Un’immagine o un asset assente, eliminato o non risolto viene omesso dalla galleria e dal confronto; un asset con URL presente deve avere URL valido e testo alternativo non vuoto. Le immagini esposte contengono solo `url`, `alt` e l’eventuale `caption`. Il dominio non genera srcset, dimensioni responsive o markup: questi aspetti appartengono alla futura presentazione.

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

Gli schemi esistenti `home`, `profile` e `project`, i relativi URL e i riferimenti vengono conservati. L’implementazione iniziale non ha modificato documenti remoti. La successiva compilazione dei contenuti reali ha creato tre sole bozze dei nuovi tipi (profilo, curriculum e Assoe), senza pubblicazioni o modifiche ai documenti precedenti. La sezione **Dominio portfolio · fase 1** rende disponibili i nuovi schemi nello Studio locale. Le query del nuovo adapter leggono solo i nuovi tipi: restituiscono null o elenchi vuoti quando mancano documenti nella prospettiva selezionata. Le route Progetti, dettaglio e CV usano il nuovo repository tramite src/content/portfolio-repository.ts. Il provider precedente in src/content/ resta usato dalla homepage. Non viene introdotta una conversione dei vecchi documenti.

## Verifiche

Usare Node 24 della versione indicata in `.nvmrc`. Non sono aggiunte dipendenze o modificati lockfile.

| Comando | Perimetro |
| --- | --- |
| `npm run test:domain` | Unit test offline del nuovo dominio, adapter e regole condivise dello Studio |
| `npm test` | Nuovi unit test e suite esistente, incluso rendering Astro con dati controllati |
| `npm run test:coverage` | V8 su tutti i moduli JS/MJS/TS di src, LCOV in `coverage/lcov.info`, soglie 95% righe / 90% rami / 100% funzioni e presenza dei moduli attesi |
| `npm run check:domain` | strict, exactOptionalPropertyTypes, noUncheckedIndexedAccess e compatibilità delle importazioni TypeScript eseguibili da Node |
| `npm run check` | Astro check seguito dal controllo dedicato del dominio |
| `npm --prefix studio run check` | Tipi dello Studio e schemi registrati |
| `SANITY_STUDIO_PROJECT_ID=bicktest SANITY_STUDIO_DATASET=production SANITY_CLI_TELEMETRY_DISABLED=1 npm --prefix studio run check:schema` | Compilazione ed estrazione locale dello schema con configurazione sintetica |

I test white box esercitano rami e limiti dei validatori; i test black box verificano risultati completi, lo stesso contratto su entrambi gli adapter, assenze, duplicati, isolamento delle copie, errori del client e recupero. Il trasporto Sanity è simulato: le prove non certificano la disponibilità di un dataset reale né l’esecuzione delle query nel servizio remoto. V8 misura i moduli eseguibili; per le sole interfacce di `models.ts` e `repository.ts` il compilatore di Node può attribuire righe a dichiarazioni e commenti cancellati, senza significato di copertura funzionale. Gli schemi dello Studio e i template Astro restano fuori dalla percentuale V8; si verificano rispettivamente con tipi/compilazione e con i test di rendering esistenti. La compilazione dello schema non è una pubblicazione o una migrazione di contenuti.

Riferimenti di implementazione: [proiezioni e dereferenziazione GROQ](https://www.sanity.io/docs/content-lake/how-queries-work), [validazione Studio](https://www.sanity.io/docs/studio/validation).

## Composizione del frontend

`src/content/portfolio-repository.ts` sceglie InMemoryAdapter o SanityAdapter. Le route e i componenti non importano il client Sanity e non leggono documenti grezzi. `PORTFOLIO_SOURCE=local` restituisce dati vuoti; `sanity` legge i nuovi documenti pubblicati. Solo in sviluppo PORTFOLIO_PREVIEW_DRAFTS=true abilita la prospettiva drafts e richiede un token Viewer server; le build ignorano il flag. Il flag PORTFOLIO_DEMO, applicabile solo in sviluppo, carica dinamicamente le fixture sintetiche esplicitamente autorizzate dall’utente. L’anteprima reale tiene questo flag disattivato e legge le bozze del CMS, senza copiare il CV nei sorgenti. Nessun errore CMS attiva un ripiego sulla demo. Le build ignorano il flag dimostrativo.

`src/presentation/portfolio.ts` prepara le props della scheda e delle immagini e la rappresentazione delle date; `src/config/portfolio.ts` raccoglie i testi delle nuove pagine. La scheda e il componente immagini condivisi dipendono da props di presentazione, senza formati CMS. La homepage mantiene il suo aspetto attuale e la variante compatta della scheda. Le nuove pagine usano PortfolioLayout e stili limitati alla classe portfolio-shell.

L’archivio viene reso interamente dal server, senza ricerca o filtri per categoria. I dettagli mantengono il ritorno all’elenco e non mostrano collegamenti ad altri progetti. Queste pagine sono consultabili anche senza JavaScript. Il CV stampa solo il contenuto già reso, con contatti pubblici; il profilo completo non viene serializzato in uno script o in un componente client. Dopo l’approvazione sono verificate le interazioni di navigazione da tastiera, il comando di stampa, gli stili print e la generazione PDF, con Edge headless isolato a 320/390/768/1440px. Le prove non certificano la compatibilità fra browser né tutti i requisiti WCAG.

Nel server di sviluppo il dettaglio progetto viene reso su richiesta e legge il repository corrente, anche per nuovi slug o contenuti rimossi; la build mantiene getStaticPaths e output statico. Le anteprime demo o bozze hanno avviso esplicito e noindex. Email e telefono possono essere omessi interamente; il profilo corrente non li contiene, secondo la scelta dell’utente. Riferimento: [prospettive draft e published](https://www.sanity.io/docs/content-lake/perspectives).
