---
name: "bickpenna — Blocco Appunti 4 Colori"
description: "Sistema di design ispirato a un blocco appunti tecnico a quadretti bianchi scritto a mano con penna Bic 4 colori ed evidenziatori fluo."
---

## Overview

**bickpenna** è l'identità visiva di uno sviluppatore web freelance che progetta e costruisce siti su misura con la chiarezza di un taccuino tecnico. L'estetica riproduce un foglio bianco a quadretti netti e regolari, privo di ingiallimenti o pieghe, su cui idee, architetture e interfacce prendono vita con il tratto organico della **penna Bic 4 colori** (Blu, Nero, Rosso, Verde) e tocchi mirati di evidenziatore giallo fluo.

Il tono è diretto, artigianale e competente: niente ornamenti digitali generici, niente ombre sfumate o gradienti lucidi. La gerarchia nasce dal colore dell'inchiostro, dal tratto leggermente irregolare disegnato a mano libera, dalle annotazioni a margine e dallo spazio bianco del foglio.

## Colors

La palette riproduce fedelmente i quattro inchiostri della penna Bic e gli evidenziatori da scrivania, su una superficie di carta bianca a quadretti grigio chiaro.

- **Blu Bic (`bic-blue`):** Inchiostro principale per testi correnti, descrizioni, paragrafi e collegamenti.
- **Nero Bic (`bic-black`):** Inchiostro strutturale per titoli principali, cornici dei box, intestazioni e contorni netti.
- **Rosso Bic (`bic-red`):** Inchiostro di revisione per note a margine, sottolineature d'enfasi, asterischi, avvisi e callout.
- **Verde Bic (`bic-green`):** Inchiostro positivo per spunte di verifica, risultati raggiunti e tag tecnologici.
- **Evidenziatori (`highlighter-yellow`, `highlighter-green`, `highlighter-pink`):** Usati con parsimonia su parole chiave nei titoli e sulle Call to Action principali.

```yaml
colors:
  paper: "#FFFFFF"
  grid-line: "#E2E8F0"
  bic-blue: "#1D4ED8"
  bic-black: "#111827"
  bic-red: "#DC2626"
  bic-green: "#15803D"
  highlighter-yellow: "#FEF08A"
  highlighter-green: "#BBF7D0"
  highlighter-pink: "#FBCFE8"
  light:
    primary: "#1D4ED8"
    on-primary: "#FFFFFF"
    secondary: "#DC2626"
    on-secondary: "#FFFFFF"
    tertiary: "#15803D"
    on-tertiary: "#FFFFFF"
    surface: "#FFFFFF"
    on-surface: "#111827"
    surface-container: "#F8FAFC"
    on-surface-variant: "#1D4ED8"
    outline: "#111827"
    outline-variant: "#E2E8F0"
```

## Typography

La tipografia combina un tratto espressivo e giocoso per titoli e logo con una scrittura pulita e ordinata per i testi lunghi e una spaziatura monospazio per tag tecnici e metadati.

- **Titoli & Logo (`Permanent Marker`):** Sostituto Google Fonts per *Orange Juice*, usato per il logo `bickpenna`, i titoli di sezione e le parole d'impatto.
- **Corpo & Annotazioni (`Truculenta`):** Sans-serif umanistico compatto e molto leggibile per descrizioni, case study, form e appunti a margine.
- **Tag & Metadati (`Spline Sans Mono`):** Monospace tecnico per badge tecnologici, date, step numerati e note di codice.
- **Icone:** Tutte le icone, frecce, linee ondulate e cornici sono **SVG inline** disegnati a mano libera con tratto a penna (nessun icon font esterno).

```yaml
typography:
  display-lg:
    fontFamily: "Permanent Marker"
    fontSize: 48px
    fontWeight: 400
    lineHeight: 56px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Permanent Marker"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Permanent Marker"
    fontSize: 36px
    fontWeight: 400
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Permanent Marker"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Permanent Marker"
    fontSize: 24px
    fontWeight: 400
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Truculenta"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Truculenta"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Truculenta"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Truculenta"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.25px
  label-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.25px
```

## Layout & Spacing

La pagina è un grande foglio a quadretti (`24px x 24px`, linee `#E2E8F0` su `#FFFFFF`) con un contenitore centrale arioso su desktop (max-width `1200px`) e una colonna fluida su mobile (`390px` con margini laterali `20px`–`24px`).

- **Desktop (`1280px`):** Griglie a 2 o 3 colonne per progetti in evidenza, layout a 2 colonne per Chi sono & CV, e spazio dedicato ai margini per annotazioni e freccette in rosso Bic.
- **Mobile (`390px`):** Tutte le griglie collassano in una singola colonna; le note a margine si posizionano sopra o sotto il blocco di riferimento; l'header passa al menu hamburger disegnato a mano.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Nessuna ombra sfumata (`box-shadow` morbido) o effetto vetro (`backdrop-blur`). La profondità è ottenuta esclusivamente con tecniche da blocco appunti:

- **Sovrapposizione carta su carta:** I box principali hanno sfondo `#FFFFFF` netto sopra la griglia a quadretti, delimitati da bordi organici in Nero Bic.
- **Ombra a tratteggio/offset secco:** Piccolo offset netto in Nero o Blu Bic (`3px 3px 0px #111827`) o cornice SVG irregolare per dare stacco tattile.
- **Evidenziatore:** Bande di `#FEF08A` dietro le parole chiave o sotto i bottoni primari per attirare l'occhio senza appesantire.

## Shapes

Niente riquadri geometrici rigidi o righe perfettamente diritte. I contorni usano raggi leggermente asimmetrici (es. stile organico a mano libera tramite `border-radius` irregolari o cornici SVG) con linee ondulate per separatori e sottolineature.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Le micro-interazioni simulano il tratto rapido di una penna o il passaggio di un evidenziatore: scatti netti e immediati senza rimbalzi elastici eccessivi.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tono di voce:** Chiaro, pratico, ironico quanto basta ("Siti veloci, zero fuffa"). Parla in prima persona come uno sviluppatore freelance trasparente.
- **Maiuscole:** Sentence case per titoli e descrizioni; minuscolo per il brand `bickpenna`.
- **Etichette d'azione:** Verbi concreti orientati al risultato (`Guarda i progetti`, `Richiedi un sito`, `Leggi il case study`, `Invia richiesta di preventivo`).
- **Lingua:** Italiano naturale e diretto su tutte le pagine e i componenti.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Do's and Don'ts

- **Do:** Usare lo sfondo a quadretti `#E2E8F0` su `#FFFFFF` in tutte le pagine.
- **Do:** Usare SVG inline per frecce, cornici, spunte verdi, sottolineature rosse e icone disegnate a mano.
- **Do:** Mantenere l'header sticky con linea ondulata a penna e il footer comune con doppia linea irregolare.
- **Don't:** Non usare mai carta ingiallita, pieghe finte, gradienti viola/blu, `backdrop-blur` o ombre sfumate generiche.
- **Don't:** Non usare Material Symbols o altri icon font; usare solo SVG inline a mano libera.
