# Signature-momenten — visuele upgrade

Datum: 2026-12-07
Status: goedgekeurd door Sander (2026-12-07)

## Intent

De site moet visueel op Awwwards-niveau komen ("digitale galerie", zie `PORTFOLIO_BRIEF.md` §2). Het netwerk met de obsidiaan/kintsugi-sculpturen haalt dat niveau al. De rest niet: na het netwerk wordt de pagina een reeks donkere tekstblokken, en de overgang van portret naar netwerk is een leeg zwart scherm. Sander wil "eigenlijk alles" mooier. Gekozen aanpak: vier signature-momenten groot neerzetten, plus polish waar die momenten raken.

## Wat we zagen (1440×900, lokaal)

- **De reis (scroll ~0.2–0.6):** leeg zwart scherm met "Van vorm naar *netwerk*." Het portret lost wel op (`simVelocity.glsl`: `uScrollDissolve` → burst, deeltjes duwen in −z), maar de camera vliegt er voorbij en de deeltjes zijn te klein en te donker om de stroom te zien.
- **Verhaal:** kleine bodytekst in twee kolommen. De brief vraagt om 3–4 grote zinnen die regel voor regel in beeld scrollen.
- **Werkwijze:** vier gelijke kolommen. De brief verbiedt "een rij gelijke kaartjes".
- **Contact:** een standaard footer. De brief vraagt dat de deeltjes hier samenkomen tot een rustige afsluiting.
- **Spooklabels:** de `Html`-labels van het netwerk (`ConstellationNetwork.tsx:474-486`) blijven op ~15–30% zichtbaar achter de editoriale secties. Het portret en het netwerk dimmen via `editorialDepth`, maar niet tot nul.
- **Kleur:** de jellyfish-deeltjes krijgen een cyaan tint (`jellyfishFragment.glsl:21`), terwijl het palet amber en parelmoer is.

## Goals

1. **De reis:** de stroom van portret naar netwerk is zichtbaar en mooi. Op elk scrollpunt tussen 0.15 en 0.7 staat er licht in beeld dat duidelijk "onderweg" is.
2. **Verhaal:** groot gezet (serif, ~display-formaat). Woorden en regels lichten op terwijl je scrolt (scrubbed), in plaats van één fade-in.
3. **Werkwijze:** één doorlopend pad. Een amberen lijn tekent zich bij het scrollen en de vier stappen hangen asymmetrisch aan die lijn.
4. **Contact-finale:** de bestaande portretdeeltjes vormen bij contact een rustige derde vorm achter de kop.
5. **Polish waar het raakt:** cyaan eruit, spooklabels weg, projectknoppen onder het netwerk in galerie-stijl in plaats van pillen.

## Non-goals

- Geen nieuwe content of copy (behalve hoogstens een kortere verhaalzin als iets niet groot past; vooraf voorleggen).
- Expertise-sectie blijft zoals in commit `ea19a90`.
- Projectpaneel: alleen het springen van de pagina bij openen valt erbuiten (zie Open punten). De opmaak van het paneel verandert niet.
- Geen nieuwe dependencies.

## Anti-goals

- Druk of schokkerig worden. Beweging blijft "met gewicht" (brief §2).
- Lagere fps op een gemiddelde laptop, of mobiel dat breekt.
- Een tweede deeltjessysteem naast het bestaande. We hergebruiken de portretdeeltjes.
- Teksten die alleen leesbaar zijn als de animatie klaar is. Zonder JS, en met `prefers-reduced-motion`, staat alle tekst gewoon volledig in beeld.

## Constraints

- Stack staat vast: R3F, eigen GLSL-sim (FBO ping-pong in `ParticlePortrait.tsx`), GSAP + ScrollTrigger, Lenis, Tailwind, Zustand.
- Gedeelde scrollstaat via `scrollState` (`raw`/`smooth` over de runway, `editorialDepth` daarna). Uitbreiden mag, vervangen niet.
- Kwaliteitsniveaus `high`/`medium`/`low` en `reducedMotion` moeten elk moment netjes afhandelen.
- Mobiel (<768px): eenvoudiger variant van elk moment, geen pinning die het scrollen kaapt.

## Approaches (overwogen)

- **A. Polish-ronde over alles:** typografie, spacing, kleur, hovers. Snel en veilig, maar levert "netter" op en niet "wow". Afgewezen als hoofdaanpak, wel meegenomen als onderdeel.
- **B. Signature-momenten (gekozen door Sander):** vier momenten zwaar aanzetten en de bestaande deeltjes-sim hergebruiken. Het meeste effect per uur, en het blijft één samenhangend systeem met het netwerk dat al goed is.
- **C. Volledig herontwerp van de onderste secties:** het meeste werk, en een grote kans dat het minder samenhangt met het netwerk. Afgewezen.

## Ontwerp per moment

### 1. De reis — zichtbare stroom
Tuning van wat er al is, geen nieuw systeem:
- In de dissolve-fase stromen de deeltjes langs het camerapad in plaats van alleen in −z weg te duwen (`simVelocity.glsl`). Daardoor blijven ze in beeld terwijl de camera over `posCurve` beweegt.
- Puntgrootte en helderheid gaan tijdens de transit omhoog: een piek rond `s≈0.35–0.55` in `uPointSize` en alpha, met snelheid als extra helderheid. Daardoor ontstaan lichtstrepen.
- De interlude-kop blijft staan, maar zweeft nu ín de stroom (de radial-gradient-achtergrond blijft voor leesbaarheid).
- Mobiel: dezelfde shader met het bestaande lagere deeltjesaantal. `reducedMotion`: ongewijzigd (die springt al direct naar het doel).

### 2. Verhaal — groot en gescrubd
- De layout wordt één kolom, breed. De kop blijft. De drie zinnen staan in serif op ongeveer `clamp(2rem, 4.2vw, 3.8rem)`, met een sleutelwoord per zin in cursief of amber (keuze builder; er wordt geen copy toegevoegd).
- Nieuwe, kortere copy (goedgekeurd door Sander), vervangt `story.lines` in `src/content/site.ts`:
  - NL: "Jarenlang zat ik aan tafel bij klanten: luisteren, doorvragen, scherp krijgen wat ze écht nodig hebben." / "Nu bouw ik met diezelfde antenne AI-producten die landen." / "Ik sla de brug tussen klantvraag en werkende code."
  - EN: "For years I sat across from clients: listening, probing, finding what they actually needed." / "Now I use that same radar to build AI products that ship." / "I bridge the client's question and working code."
- Woorden worden in spans gesplitst. Een ScrollTrigger met `scrub` laat hun opacity oplopen van ~0.15 naar 1 terwijl de sectie door beeld gaat. Geen pinning.
- Bij `reducedMotion` of zonder JS staan alle woorden direct op opacity 1.

### 3. Werkwijze — één pad
- Desktop: één SVG-pad (zachte golf) over de volle breedte. `stroke-dashoffset` wordt gescrubd zodat de lijn zich tekent. De vier stappen hangen afwisselend boven en onder het pad, op verschillende hoogtes. Bij elke stap zit een klein amberen punt dat oplicht zodra de lijn het bereikt.
- Mobiel: het pad wordt verticaal langs de linkerrand, met de stappen eronder gestapeld.
- Semantiek blijft een `<ol>`. Het pad is `aria-hidden`.

### 4. Contact — deeltjes-finale
- In `ParticlePortrait` komt een derde doeltextuur `uFinaleTex` bij, gebouwd op dezelfde plek als `targetData`. Vorm: een brede, liggende horizon-ellips of ring van licht. Rustig, zonder tekst of logo.
- Een nieuwe `scrollState.finale` (0..1) loopt op terwijl de contactsectie in beeld komt. Hij wordt berekend in `SmoothScrollProvider`, op dezelfde manier als `editorialDepth`.
- De wrapper-gradient in `src/app/page.tsx` (eindigt op `--bg-void` 90%) zou de finale grotendeels afdekken. *Mijn call:* de gradient laten uitlopen vóór Contact, zodat Contact een transparante achtergrond krijgt. De inhoud van Expertise verandert niet, alleen de achtergrond op paginaniveau.
- `desiredPos = mix(mix(home, target, uNetworkForm), finale, uFinale)`. De dim van `editorialDepth` wordt bij de finale weer opgeheven, zodat het licht terugkomt.
- De camera krijgt bij de finale een vaste, frontale stand, zodat de vorm netjes achter de contactkop valt.
- Het netwerk (`ConstellationNetwork`) dimt bij de finale tot 0.

### 5. Polish
- `jellyfishFragment.glsl`: de cyaan tint wordt amber/parelmoer en blijft subtiel.
- De netwerklabels gaan naar opacity 0 en `visibility:hidden` zodra `editorialDepth > ~0.3`.
- De projectknoppen onder het netwerk worden een editoriale rij in plaats van pillen: nummer plus titel, haarlijn eronder en amber bij hover. Ze blijven buttons met de bestaande handlers.

## Wat bij de builder ligt

- De exacte curves, timings en waarden van de shaders: tunen op oog, op 1440×900 en 390×844.
- De vorm van het pad in Werkwijze.
- Welke woorden in het verhaal accent krijgen.
- Of de finale-vorm een ellips, een ring of een horizonlijn wordt, zolang hij rustig is en achter de kop past.

## Verificatie

- Lokaal per moment screenshots op desktop en mobiel, met reduced-motion aan en uit.
- `npm run typecheck` en `npm run build` zijn groen.
- fps-check op de reis en de finale met het Performance-paneel. Geen merkbare daling ten opzichte van nu.

## Open punten (buiten scope, apart melden)

- Bij het openen van een projectpaneel springt de pagina naar de Verhaal-sectie.
- Console: "Attempted to synchronously unmount a root while React was already rendering" (4×).
