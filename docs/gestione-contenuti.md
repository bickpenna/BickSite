# Gestione dei contenuti

Il [pannello Sanity](https://bicksite.sanity.studio/) gestisce i contenuti del portfolio e richiede un account autorizzato. Il progetto dedicato è **BickSite**, Project ID `6u44a4wq`, dataset pubblico `production`. Per avviare lo Studio localmente seguire il [README](../README.md#avvio-locale).

Salvare una bozza, pubblicare un documento e aggiornare il sito pubblico sono tre passaggi distinti. Le bozze appaiono soltanto nell'anteprima locale configurata; dopo la pubblicazione editoriale occorre una nuova build su `main`.

## Profilo e homepage

Il profilo contiene nome, nickname, headline, bio breve, bio estesa, località, recapiti, social e immagine facoltativa.

- La homepage mostra la bio breve, condivisa con il documento CV, e i social selezionati per la home. Il CV mostra tutti i social compilati, nello stesso ordine.
- Il titolo della sezione contatti è modificabile; i pulsanti mostrano il nome della piattaforma. I social non compaiono nel footer.
- L'immagine della homepage richiede testo alternativo e può avere una didascalia. È statica, non apre il visualizzatore e compare soltanto sopra 960px; se assente non viene aggiunto un segnaposto.
- La variante con il solo asterisco rosso è conservata in `public/branding/asterisco.svg`; quella con scritta in `public/branding/bickpenna-asterisco.svg`. La scelta effettiva appartiene al campo immagine del profilo in Sanity.
- Email e telefono sono facoltativi. `isPublic` decide se mostrare un recapito presente; non protegge un dato salvato nel dataset pubblico. Omettere i dati che non devono essere accessibili.

Gli host HTTPS dei social devono essere autorizzati in `PORTFOLIO_LINK_HOSTS`, sia nell'ambiente locale sia nelle variabili Actions. Per i collegamenti del portfolio sono previsti `assoe.it`, `github.com`, `www.instagram.com` e `instagram.com`; usare gli host effettivi degli URL inseriti.

## Curriculum

Lavoro, volontariato e attività istituzionali, formazione, competenze, lingue e certificazioni sono gruppi separati. Le voci conservano l'ordine degli array: trascinarle nello Studio per riordinarle. I titoli di lavoro e volontariato sono modificabili; il sito non classifica i ruoli automaticamente.

Le date accettano anno o anno-mese. Attivare esplicitamente la voce corrente e non aggiungere una data finale nello stesso caso. Per attività ricorrenti usare l'etichetta del periodo. Le note di livello delle competenze rimangono nei dati, ma il CV mostra soltanto i nomi delle competenze.

**Esporta CV in PDF** apre la stampa di un documento A4 dedicato. Scegliere **Salva come PDF** nel dialogo del browser. Il documento contiene nome, recapiti pubblici, bio breve e sezioni del curriculum; usa una colonna e regole per salti pagina e voci lunghe. Non viene mantenuta una copia PDF statica da aggiornare a mano.

## Categorie e progetti

Le categorie hanno un nome, uno slug e un colore. Il selettore offre quattro colori iniziali e consente un valore personalizzato. Il nome comunica la categoria anche senza distinguere i colori. Una modifica alla categoria si applica ai progetti che la referenziano.

Ogni progetto contiene ID stabile, titolo, slug, riepilogo, categoria, contenuti, ruolo, anno, tag, tecnologie e collegamenti. Modificare lo slug cambia l'indirizzo della pagina: valutare i collegamenti esistenti prima della modifica.

**Ordine editoriale** ordina archivio e progetti in evidenza: numeri piccoli prima. La categoria non raggruppa o riordina l'archivio. **In evidenza nella homepage** seleziona al massimo tre progetti; lo Studio segnala il superamento e la homepage applica comunque il limite. Senza selezioni compare uno stato vuoto; l'archivio conserva tutti i progetti.

La prima immagine della galleria è la copertina, usata anche nelle schede. Le immagini successive compongono la galleria dei progetti senza racconto illustrato. Aggiungere testo alternativo a ogni immagine e una didascalia quando utile. Le schede mostrano al massimo tre tecnologie; lo stack completo rimane in **Strumenti e dettagli**.

### Racconto illustrato e confronto

**Racconto illustrato** contiene sezioni riordinabili con titolo, paragrafi e immagini. Il sito mostra le immagini dopo il paragrafo introduttivo della sezione, preservando l'associazione editoriale. Senza racconto usa **Descrizione semplice**, confronto e galleria disponibili.

**Confronto rifacimento** contiene le immagini prima/dopo. Con un racconto viene mostrato dopo il primo capitolo; l'indice viene generato automaticamente dai contenuti presenti. Non serve compilare un secondo elenco di capitoli.

I paragrafi della descrizione e del racconto accettano link inline, per esempio `[Curriculum](/cv/)` o `[Repository](https://github.com/esempio/progetto)`. Titoli, riepiloghi e didascalie restano testo semplice. Sintassi, destinazioni autorizzate e colori sono descritti in [collegamenti.md](collegamenti.md).

## Impostazioni del sito

Il pannello contiene favicon, email privacy, data di aggiornamento e contenuti completi di **Privacy e cookie** e **Licenze e crediti**. Sezioni, paragrafi e collegamenti sono ordinabili. Gli ID delle sezioni devono essere distinti; gli URL informativi seguono la policy definita nel dominio.

Per la favicon caricare un PNG quadrato di almeno 64×64px oppure un SVG quadrato. L'icona si applica a tutte le route, inclusa la 404. Senza asset viene usato `public/favicon.svg`.

L'email privacy è distinta dai recapiti del profilo. Le informative non hanno copie editoriali di ripiego nel codice: contenuti incompleti mostrano una pagina di preparazione, esclusa dalla sitemap e con `noindex`. Il controllo della build blocca il rilascio finché i dati necessari non sono completi.

Il codice originale usa MIT; testi, CV, immagini e marchi seguono condizioni separate. Mantenere i contenuti editoriali coerenti con [NOTICE.md](../NOTICE.md). Il testo MIT pubblico viene generato da `LICENSE`, senza una seconda copia manuale.

## Anteprima e pubblicazione

1. Salvare i documenti in bozza e provarli nell'anteprima locale configurata su `http://127.0.0.1:4323/`.
2. Dopo l'approvazione, pubblicare prima eventuali categorie nuove e poi i progetti che le usano; pubblicare anche profilo, curriculum o impostazioni interessati.
3. Avviare il workflow **Verifica e pubblicazione** su `main` per generare il sito dai contenuti pubblicati.
4. Attendere pipeline e Pages, quindi controllare le pagine aggiornate sul dominio pubblico.

Lo Studio gestisce il rafforzamento dei riferimenti a categorie in pubblicazione. Pubblicare una categoria prima del documento che la usa evita riferimenti a sole bozze. Le modifiche agli schemi richiedono anche l'aggiornamento dello Studio online; i passaggi sono nella [guida alla pubblicazione](pubblicazione.md).

Il sito non integra analytics, tracker o incorporamenti social. Aggiungere servizi di terzi richiede una valutazione specifica della privacy.
