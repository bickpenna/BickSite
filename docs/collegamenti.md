# Collegamenti e navigazione

La destinazione determina il colore del collegamento in tutto il sito. Il testo resta blu; non si aggiungono frecce decorative. Queste convenzioni valgono anche per i collegamenti inseriti nei paragrafi dei progetti.

| Destinazione | Accento | Esempi |
| --- | --- | --- |
| Un’altra pagina del sito | Rosa `--highlight-pink` | Curriculum, archivio, dettaglio progetto, Privacy |
| Una sezione della stessa pagina | Verde `--highlight-green` | Esperienze, Formazione, Prima e dopo |
| Un servizio o sito esterno | Giallo `--highlight-yellow` | Visita il sito, repository, Instagram, email e telefono |

Un link a `/cv/#formazione` da un progetto è rosa: apre un’altra pagina. Lo stesso link nel CV è verde. Gli URL assoluti del dominio canonico sono riconosciuti come interni anche nell’anteprima locale. Un cambiamento dei parametri di ricerca è trattato come navigazione di pagina.

## Aspetto e interazioni

- I link testuali hanno sempre una sottolineatura spessa, nel colore della destinazione, con effetto evidenziatore.
- Gli indici con asterisco hanno sempre la sottolineatura verde, anche a riposo; hover e focus aggiungono l’evidenziatore azzurro. L’asterisco è decorativo e non viene letto dagli screen reader.
- Hover e focus aggiungono un fondo azzurro pastello `--highlight-blue`, mantenendo la sottolineatura del colore della destinazione. Il focus da tastiera mantiene anche il contorno blu visibile.
- I pulsanti che sono collegamenti usano il colore della destinazione come fondo; il fondo diventa azzurro durante hover e focus.
- Le schede dell’archivio e della homepage mantengono un unico collegamento, esteso all’intera superficie. Il titolo conserva il suo aspetto originale, senza sottolineatura o evidenziatore anche durante hover/focus. Solo il testo del collegamento «Leggi il progetto» ha accento rosa ed effetto azzurro durante hover o focus. Etichette e colori delle categorie restano editoriali.
- Il marchio `bickpenna*` mantiene il suo aspetto. Stampa, apertura immagini, zoom e chiusura sono azioni con stile neutro ed effetto azzurro; non rappresentano destinazioni di navigazione.

Usare etichette comprensibili: il colore accompagna il testo e la struttura, senza sostituire l’indicazione della destinazione. Nessuna freccia viene aggiunta ai collegamenti esterni.

## Indice dei progetti

Il dettaglio raccoglie tutti i collegamenti in un solo pannello **In questa pagina**, inizialmente chiuso, con una piccola chevron subito accanto al titolo, verso destra da chiuso e verso l’alto da aperto. Il titolo non mostra il numero delle voci. Tutte le voci formano un unico elenco che segue l’ordine del contenuto nella pagina: primo capitolo, **Prima e dopo** quando presente, poi i capitoli successivi. Non viene aggiunto un rimando generico «Il progetto» oltre al primo capitolo: nel progetto Assoe la prima voce è già il capitolo con quel titolo. Il confronto è quindi la seconda voce, con lo stesso aspetto delle altre, senza gruppo separato e senza modificare la numerazione dei capitoli del racconto.

La chevron indica soltanto lo stato del pannello: i collegamenti di navigazione restano senza frecce decorative. L’indice non aggiunge una linea tratteggiata inferiore: la separazione dal racconto è affidata al solo bordo del primo capitolo. Il controllo è un `details/summary` nativo, utilizzabile anche da tastiera; non contiene un collegamento annidato nel pulsante di apertura. Nessun collegamento della capitolazione resta fuori dal pannello. Titoli e ordine dei capitoli derivano dalle sezioni del racconto nel CMS, senza una seconda lista da compilare. Ogni voce usa l’asterisco condiviso, la sottolineatura verde sempre visibile e l’hover/focus azzurro. Due colonne su desktop, una fino a 48rem; il salto al capitolo lascia spazio all’intestazione fissa. Il pannello compare quando ha almeno due destinazioni; con zero o una voce viene omesso. Senza racconto, l’elenco segue descrizione semplice, confronto e galleria, limitandosi alle sezioni presenti.

`ProjectIndex.astro` compone la navigazione e il pannello. La funzione `projectChapterId` in `src/presentation/portfolio.ts` condivide gli ID con `ProjectStory.astro`; gli ID esistenti `case-chapter-0`, `case-chapter-1` e successivi rimangono invariati.

## Link nei testi dei progetti

In Sanity i paragrafi di **Descrizione semplice** e **Racconto illustrato → Testo** accettano la sintassi dei collegamenti Markdown inline:

```md
Leggi [il curriculum](/cv/).
Torna [all’inizio del progetto](#project-title).
Apri [il repository](https://github.com/esempio/progetto).
```

Si scrive il testo fra parentesi quadre e la destinazione fra parentesi tonde. L’aspetto viene calcolato automaticamente. Non serve inserire colori, classi o HTML.

Le destinazioni interne iniziano con `/` oppure `#`. Usare soltanto ancore presenti nella pagina: `#project-title` per il titolo, `#project-story` per il racconto, `#project-description` per la descrizione semplice e `#project-comparison` per il confronto, quando le rispettive sezioni sono presenti. I titoli dei capitoli del racconto hanno ID `case-chapter-0`, `case-chapter-1` e così via, secondo l’ordine editoriale.

Gli URL esterni devono essere HTTPS, privi di credenziali e porte personalizzate, su un host esatto autorizzato in `PORTFOLIO_LINK_HOSTS`. La configurazione è la stessa usata per gli altri link del CMS; aggiungere un dominio richiede aggiornare ambiente locale e configurazione di build. Gli URL del dominio canonico del sito sono accettati come interni.

È supportata solo la sintassi `[testo](destinazione)`: grassetti, immagini Markdown, titoli dei link, link annidati e HTML non vengono interpretati. Per parentesi negli URL usare `%28` e `%29`; per spazi usare `%20`. URL nudi non diventano automaticamente collegamenti. Sintassi incompleta e destinazioni non autorizzate rimangono testo letterale, senza link attivo. I campi dedicati di email e telefono continuano a generare i rispettivi collegamenti; questa sintassi editoriale non abilita `mailto:` o `tel:`.

Titoli, riepiloghi delle schede, metadati e didascalie restano testo semplice. I link editoriali si inseriscono nei paragrafi della pagina di dettaglio; le schede conservano la propria unica destinazione.

## Implementazione

| File | Responsabilità |
| --- | --- |
| `src/presentation/links.ts` | Classificazione delle destinazioni e parsing/validazione dei link inline |
| `src/components/SiteLink.astro` | Collegamento nativo, etichetta e attributo `data-link-kind` |
| `src/components/SectionLink.astro` | Collegamento alle sezioni con asterisco condiviso |
| `src/components/InlineLinks.astro` | Rendering dei paragrafi tramite testo escaped e `SiteLink`, senza `set:html` |
| `src/styles/global.css`, `src/styles/links.css` | Colori e regole condivise di riposo, hover e focus |

Per nuovi collegamenti usare `SiteLink`, senza assegnare manualmente un colore. Passare attributi nativi come `aria-current`, classi e `rel` al componente. Per i rimandi degli indici usare `SectionLink`. Nessuno script nel browser è necessario per classificare i link.

La demo locale del progetto **Bottega di quartiere** contiene un paragrafo con tutte e tre le destinazioni, nella descrizione espandibile. Usa soltanto fixture dichiarate e non modifica i contenuti del CMS.

I test coprono classificazione, URL non ammessi, sintassi vuota o incompleta, escaping e integrazione nei paragrafi e nelle schede. Pipeline e verifica browser vanno ripetute sulla revisione da consegnare dopo l'approvazione dell'anteprima, secondo il flusso descritto in [pubblicazione.md](pubblicazione.md).
