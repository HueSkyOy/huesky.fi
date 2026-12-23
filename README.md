# huesky.fi

Staattinen sivusto: HTML + CSS, ei build-vaihetta, ei riippuvuuksia.

## Rakenne

- `index.html` – etusivu (FI), sisältää yhteydenottolomakkeen (Netlify Forms)
- `palvelut/<palvelu>/index.html` – palvelusivut (FI)
- `tietoa/index.html` – Tietoa-sivu (FI): tekijä, tausta vuosineen ja kalusto; englanniksi `en/about/index.html`
- `en/` – englanninkieliset sivut samalla rakenteella
- `css/style.css` – kaikki tyylit yhdessä tiedostossa
- `js/yotila.js` – yötila: päivä/yö-nappi, Helsingin taivas ja korttien hehku (ks. Yötila alla)
- `sitemap.xml`, `robots.txt`, `netlify.toml`

## Julkaisu

1. Luo GitHub-repo ja pushaa tämä kansio sen juureen.
2. Netlify: **Add new site → Import an existing project** → valitse repo.
   Build command: tyhjä. Publish directory: `.` (netlify.toml hoitaa tämän).
3. Netlify Forms: lomakkeet (`yhteydenotto`, `contact`) tunnistetaan
   automaattisesti ensimmäisessä deployssa. Kytke sähköposti-ilmoitus:
   Site → Forms → Notifications.
4. Domain: Site → Domain management → lisää huesky.fi ja osoita DNS Netlifyyn.
   HTTPS aktivoituu automaattisesti.
5. Julkaisun jälkeen: Google Search Console → lisää sivusto ja lähetä sitemap.

## Päivitykset

Muokkaa HTML:ää → commit → push → Netlify julkaisee automaattisesti (~30 s).

Muista päivittää molemmat kieliversiot (FI + EN), kun sisältö muuttuu.
Jos lisäät sivun, lisää se myös `sitemap.xml`-tiedostoon.

## Domain ja indeksointi (tehty 24.9.2026)

huesky.fi on kytketty ja se on Netlifyn primary domain; www.huesky.fi ohjautuu
siihen. Indeksointiesto on poistettu: robots.txt sallii indeksoinnin ja
netlify.tomlin X-Robots-Tag-rivi on poistettu. Canonical-tagit, hreflang,
og:url ja sitemap osoittavat osoitteeseen https://huesky.fi/ (ilman www).

Netlify Forms: form detection on kytketty paalle ja sahkoposti-ilmoitus menee
osoitteeseen ville.launiala@huesky.fi. Jos lomakkeisiin tulee muutoksia,
muista etta tunnistus tapahtuu vain deployn yhteydessa.

## Tekemättä (ennen julkaisua)

- Kuvat: etusivun hero-kuva on tehty (`img/hero-bg.webp` + mobiiliversio).
  Palvelusivujen kuvat lisätty 10.10.2026 (ks. Kuvat alla).
- Favicon ja OG-jakokuva (`og:image`).
- Portfolio-osio, jos haluat sen mukaan.

## Kuvat (lisätty 10.10.2026)

- `img/hero/<palvelu>.webp` (1920×960) ja `<palvelu>-m.webp` (900×1098): palvelusivujen
  yläosan taustat. Sivulla `class="hero hero-sub has-photo"` ja inline-muuttujat
  `--hero-img` / `--hero-img-m`.
- `img/video/kirsikkapuisto-loop.mp4` (+ `.webm` varalle): videotuotannon yläosan
  10 s looppi. Ladataan vain työpöydällä; mobiilissa ja vähennetyn liikkeen
  asetuksella näkyy pysäytyskuva.
- `img/galleria/*.webp` (1200 px + `-s` 600 px): palvelusivujen kuvagalleriat.
- `img/galleria/full/*.webp` (pitkä sivu 2000 px, rajaamaton): lightboxissa avautuvat isot kuvat.
  Lightbox on `js/lightbox.js`; galleriakuva kääritään linkkiin `<a class="lightbox-link" href="/img/galleria/full/…">`.
- `img/kortit/*.webp` (800×450): etusivun palvelukorttien kuvat.
- Kuvat on tehty skriptillä `../kuvat_webp.py` lähdekansiosta
  (`~/Desktop/HueSky-Projects/wwwHueSkyFi`). Skripti rajaa polttopisteen mukaan ja
  poistaa EXIF/GPS-tiedot. Uuden kuvan voi lisätä skriptin listoihin ja ajaa sen uudelleen.

## Fontit

Inter (400, 500, 600) ja Outfit (700, 800) ladataan omalta palvelimelta
kansiosta `fonts/` (woff2, latin-merkistö, SIL Open Font License – lisenssit
samassa kansiossa). Googlen fonttipalvelua ei käytetä: se hidasti mobiilin
ensimmäistä näkymää noin 0,7 s ja välitti kävijöiden IP-osoitteet Googlelle.
Uudelle painolle lisätään `@font-face` tiedoston `css/style.css` alkuun.

## Hinnat (päivitetty 12.12.2026)

Sama hinta näkyy usealla sivulla. Kun hinta muuttuu, päivitä kaikki nämä kohdat sekä FI- että EN-sivuilla:

- etusivun hinnasto (`#hinnat` / `#pricing`) ja palvelukorttien alkaen-hinta
- palvelusivun pakettikortti: hinta (`pkg-price`), verollinen hinta (`pkg-vat`, alv 25,5 %) ja yläosan hintahaarukka (`price-note`)
- palvelusivun `<title>`, `description`, `og:`-kentät ja JSON-LD, jos niissä on alkaen-hinta
- etusivun UKK ("Paketit alkavat …") ja jatkuvien palvelujen kortit
- verkkosivut-sivun tee-se-itse-vertailu (Yksi sivu -paketin hinta)

Pakettikortin Pyydä tarjous -nappi vie lomakkeelle osoitteella `/?palvelu=…&paketti=…#yhteys`.
Etusivun lopun skripti valitsee palvelun ja kirjoittaa paketin nimen viestikenttään.

## Tietoa-sivu (lisätty 12.12.2026)

Tausta-osio siirrettiin etusivulta omalle sivulleen (`/tietoa/`, `/en/about/`), ja valikon Tietoa vie sinne.
Etusivun `#tietoa` / `#about` on lyhyt nosto, jossa on linkki koko tarinaan.

- Sama Tietoa-lohko (teksti, kuva, laatikko) on etusivulla ja Tietoa-sivulla: päivitä molemmat sekä FI että EN.
- Aikajanan vuodet ovat kortin `when`-rivillä (1998–2008 Satama Interactive, 2008–2023 Trainers' House, 2016–2017 Zeeland, 2025– HueSky).
- Korostukset (`.highlight`) käyttävät väriä `--sun-text`, koska `--sun` ei täytä kontrastivaatimusta valkoisella pohjalla.
- Sivulla on rakenteinen data `ProfilePage` + `Person`; etusivun `founder` viittaa Tietoa-sivuun.

## Yötila (lisätty 23.12.2026)

Sivustolla on oma tumma ilme, joka on tehty samasta Taivaan sävyt -paletista kuin vaalea.
Laitteen asetus ratkaisee, kumpi näkyy. Ylävalikon aurinko/kuu-napilla kävijä voi valita toisin,
ja valinta säilyy selaimessa (`localStorage`, avain `hs-theme`). Jos valinta on sama kuin
laitteen asetus, se poistetaan ja sivu seuraa taas laitetta.

Sivu kertoo selaimelle tukevansa molempia tiloja (`color-scheme: light dark`). Siksi selainten
oma automaattinen tummennus (Safarin Adaptive Dark Mode, Chromen Auto Dark Theme) jättää sivun rauhaan.

- Tyylit: `css/style.css`, tiedoston lopussa osio Yötila. Värit on määritelty kerran
  `light-dark()`-funktiolla (vaalea arvo ensin, yön arvo toisena), joten erillistä tummaa tyylitiedostoa ei ole.
- Toiminta: `js/yotila.js`. Ei riippuvuuksia eikä verkkokutsuja.
- Hämärä laskeutuu: tilan vaihto on View Transition -siirtymä. Yö laskeutuu ylhäältä ja aamu nousee alhaalta.
- Tähtitaivas ja kuvien valo: yöllä sivun taustalla on paikallaan pysyvä tähtikerros, ja etusivun
  korttien kuvat hehkuvat omia värejään kortin alle. Värit lasketaan kuvasta selaimessa.
- Hero seuraa Helsingin taivasta: skripti laskee auringon korkeuden ja sävyttää heron vaiheen mukaan
  (päivä, kultainen hetki, sininen hetki, yö). Tämä toimii myös vaaleassa tilassa. Alatunnisteen rivi
  kertoo vaiheen ja auringon nousu- tai laskuajan.

Varajärjestelyt: ilman JavaScriptiä sivu seuraa laitteen asetusta, mutta nappia, taivaan vaiheita ja
hehkua ei ole. Selain, joka ei tunne `light-dark()`-funktiota (esim. Safari ennen versiota 17.5), näyttää
sivun vaaleana ilman nappia. Tuloste on aina vaalea.

Uuteen sivuun tarvitaan kolme kohtaa. Helpointa on kopioida ne olemassa olevalta sivulta:

1. `<head>`: viewport-rivin jälkeen rivit `color-scheme`, `theme-color` ja lyhyt skripti, joka lukee
   tallennetun valinnan ennen kuin sivu piirtyy (muuten sivu välähtää väärässä tilassa).
2. `<head>`: tyylitiedoston jälkeen `<script src="/js/yotila.js" defer></script>`.
3. Valikko: `<button class="theme-toggle" …>` ennen kielivalintaa. Napin teksti on FI-sivuilla
   Yötila ja EN-sivuilla Night mode.

Kun lisäät tyylejä:

- Käytä värimuuttujia (`--ink`, `--ink-soft`, `--paper`, `--mist`, `--card`, `--line`, `--primary-text`,
  `--sun-text`, `--link`). Ne vaihtuvat tilan mukana. Suoraan kirjoitettu vaalea väri ei vaihdu.
- Vaalea laatikko, joka on maalattu `--paper`-värillä, kuuluu Yötila-osion alun listaan
  (`.card, .step, …`), jotta se erottuu yön taustasta.
- Heron hehku on rajattu tekstipalstan oikealle puolelle, jotta tekstin kontrasti ei heikkene
  (`--hero-text-end`: containerin sisäreuna + 770 px). Jos heron tekstipalstaa levennetään, päivitä arvo.
- Tarkista muutos aina molemmissa tiloissa ja kapealla näytöllä.
