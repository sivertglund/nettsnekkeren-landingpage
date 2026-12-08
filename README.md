# Nettsnekkeren — nettsnekkeren.no

Statisk side uten byggesteg. Himmelen, landskapet og stjernestøvet er tegnet med Canvas 2D i `js/dots.js`, uten avhengigheter. Fontene (Oswald, Archivo, Martian Mono) ligger selv i `fonts/`.

## Opplevelsen
Hele forsiden er én oppstigning, og alt scroller fritt:
1. **Bakken:** morgenhimmel, fjell, skog og en halvbygd hytte. «LØFT MERKEVAREN DIN» i Oswald.
2. **Over skyene:** «Skreddersydde nettsider og løsninger for bedrifter.» Nettsidene vi har laget står side om side på skrå, som i en hylle. Holder du pekeren over en side, dras den fram foran hylla og vender seg mot deg der den står, mens de andre står stille og dempes. En lapp med navn, bransje og sted (og løsningen, der det finnes en) står rett under. Klikk åpner nettsiden (på mobil: sveip hylla, trykk én gang for å dra siden fram og én gang til for å åpne den). Sonene som fanger pekeren står stille, så ingenting hakker. Midt på skjermen smuldrer sidene opp i stjernestøv fra venstre, og Google-anmeldelsene scroller opp der hylla var: ett stort sitat og alle kortene ordrett.
3. **Verdensrommet:** støvet samles til en jordklode med kontinenter, KI-agenter i bane og datapakker inn mot Norge (Agentklar). Kloden står fast på skjermen (desktop) og dreier over i en 3D-rakett (fornøydgaranti).
4. **Rask, synlig og lett å oppdatere:** raketten løses sakte opp og strømmer ut i en stor spiralgalakse i bakgrunnen.
5. **Spørsmål og svar** ligger i samme seksjon, med galaksen i bakgrunnen.
6. **Gratis utkast:** «FÅ ET GRATIS UTKAST.» samles av stjernestøv, med stor e-postadresse, telefon og SMS.

## Prikkmotoren (js/dots.js)
- Hver `<section data-bg="sky|high|blue|night">` er en scene. Himmelens farger glir over hele skjermen mellom dem. `data-landscape` på første seksjon gir landskapet.
- Figuren hentes fra `[data-dots]` i seksjonen. Typer: `text` (`data-text`, `data-text-small`, `data-accent`, `data-align="center"`), `editor`, `search`, `network`, `agents` (kloden med KI-agenter), `earth` (kloden med byer), `globe`, `rocket`, `galaxy` (bakgrunn).
- `data-showcase` gir nettsidene som smuldrer opp i stjernestøv (`[data-site]`). Støvet får fargene fra skjermbildet og starter nøyaktig der siden står: de fire hjørnene (`.tile__pt`) måles på skjermen, og hvert støvkorn plasseres med perspektiv mellom dem. `data-order="x"` på hylla gjør at sidene smuldrer fra venstre.
- `data-fixed` får figuren til å stå fast på skjermen mens teksten scroller (desktop; galaksen også på mobil). `data-hold="late"` lar raketten stå til teksten er på linje med den.
- Figurene holder formen mens seksjonen er på skjermen. Mellom seksjonene glir partiklene rolig over i neste form, og 3D-figurene dreier én runde samtidig. Fremdriften glattes i tid, så overgangene spilles jevnt av uansett scrollfart.
- Musehjulet gir myk scrolling på desktop (`js/site.js`). På mobil og med redusert bevegelse er scrollingen vanlig.

## Sider
Adressene er uten `.html` (`cleanUrls` i `vercel.json`), så `/nettsider` serverer `nettsider.html`.
- `/` (`index.html`) — forsiden, én sammenhengende reise. Menyen hopper bare innad på siden.
- `/nettsider` — nettsider for bedrifter: tjenestene, prosessen, prosjektene og spørsmål om nettsidene
- `/synlig-i-chatgpt` — agentoptimalisering: hvordan vi gjør nettsider synlige i ChatGPT, Gemini og Perplexity
- `/prosjekter/murmester-henriksen`, `/prosjekter/akershus-logistikk`, `/prosjekter/sluseporten`, `/prosjekter/campbell-renhold`, `/prosjekter/hafrsfjord-ror`, `/prosjekter/grind-tech` og `/prosjekter/toten-naprapatklinikk` — kundeprosjektene

Undersidene lenkes fra bunnteksten, ikke fra menyen. Nye sider må også legges inn i `sitemap.xml` og `llms.txt`.

## Filer
```
css/style.css     # alt av stil, med @font-face for de selvhostede fontene
js/dots.js        # himmel, landskap og stjernestøv
js/site.js        # myk scrolling, meny, inntoning, ingresser som lyser opp ord for ord
assets/portfolio/ # skjermbilder av nettsidene (*-720.webp til hylla på forsiden, JPG og WebP til undersidene)
fonts/            # Oswald, Archivo og Martian Mono (woff2)
assets/og.jpg     # delingsbildet (1200×630) for Facebook, LinkedIn og SMS
llms.txt, robots.txt, sitemap.xml, vercel.json
```

Skript og stilark lenkes med et versjonsnummer (`?v=28`). Øk det når de endres, så besøkende får den nye versjonen.

## Kjøre lokalt
`python3 -m http.server 8765` og åpne http://127.0.0.1:8765 (bruk `/nettsider.html` osv. lokalt, siden den enkle serveren ikke kjenner de rene adressene)

## Gå tilbake til den forrige siden
Siden før denne omleggingen er tagget `original-side` i Git. I Vercel kan du også velge en tidligere publisering og trykke «Instant Rollback».
