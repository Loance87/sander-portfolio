# Portfolio Brief: 3D-portfoliowebsite van [Naam]

> Instructie voor de agent: dit bestand is de volledige briefing. Lees het helemaal voor context, maar bouw **alleen de stap die ik je in de chat noem**. Ga na elke stap pas verder als ik akkoord geef. Draai de site lokaal, bekijk het resultaat zelf in de browser en verbeter wat er niet goed uitziet voordat je meldt dat een stap klaar is.

---

## 1. Doel en positionering

Ik ben [Naam]. Ik kom uit sales en accountmanagement en ben overgestapt naar het bouwen van AI-producten, als [bijv. AI-consultant / AI-builder / creative technologist].

Deze site is **geen cv**. Het is een showcase die direct laat voelen wat ik kan. Binnen 10 seconden moet een bezoeker denken: *"Deze persoon bouwt echte, bijzondere dingen met AI."*

Mijn verkoopachtergrond is een sterk punt, geen voetnoot. Ik begrijp wat een klant nodig heeft en vertaal dat naar werkende AI-oplossingen.
Kernzin: **"Ik spreek de taal van de business én bouw de technologie."**

Doelgroep: [bijv. recruiters, MKB-ondernemers, tech-bedrijven, creatieve bureaus, potentiële opdrachtgevers].
Taal van de site: [Nederlands / Engels / beide met taalswitch].

---

## 2. Visuele stijl (belangrijk)

**Vermijd de typische "AI-website"-look.** Dus geen zwart met neon groen of paars, geen generieke paarse/blauwe gradients, geen glassmorphism-kaarten, geen stockachtige "tech"-iconen, geen standaard Tailwind-template-uitstraling.

Ik wil een **verfijnde, bijna kunstzinnige uitstraling, als een digitale galerie** waar mijn werk tentoongesteld wordt.

- **Achtergrond:** diep en warm, bijv. inktblauw (#0B0F1A-achtig) of donker antraciet, met een subtiele film grain / noise-textuur over de hele pagina
- **Accent:** één accentkleur die past bij licht en deeltjes, bijv. warm amber of parelmoer-wit. Spaarzaam gebruiken.
- **Typografie:** een karaktervolle display-font voor koppen (bijv. een moderne serif zoals *Instrument Serif*, *Fraunces* of *PP Editorial*-achtig) gecombineerd met een strakke sans-serif voor tekst (bijv. *Inter Tight*, *Geist* of *Satoshi*). Koppen groot en zelfverzekerd.
- **Layout:** veel ruimte, asymmetrisch waar het kan, een editoriale feel (zoals een kunstmagazine), geen rij gelijke kaartjes
- **Beweging:** vloeiend en met gewicht (easing, inertia), nooit druk of schokkerig. Smooth scrolling.
- **Details die het premium maken:** custom cursor die reageert op interactieve elementen, magnetische knoppen, tekst die per regel of woord in beeld komt, subtiele geluidseffecten (standaard uit, met een geluidsknop)

Niveau en sfeer: Awwwards "Site of the Day"-portfolio's, het werk van studio's als Active Theory, Lusion en Locomotive.

---

## 3. Tech stack

- Next.js (App Router) + TypeScript
- React 19 + React Three Fiber v9 + @react-three/drei
- @react-three/postprocessing (subtiele bloom, eventueel chromatic aberration en vignette)
- Eigen GLSL-shaders voor de deeltjes (GPGPU / FBO-techniek voor grote aantallen)
- GSAP + ScrollTrigger voor scroll-animaties, Lenis voor smooth scroll
- Tailwind CSS voor de 2D-UI
- Zustand voor gedeelde state tussen de 3D-scène en de UI
- Deploybaar op Vercel

Alle projectcontent staat in één databestand (`src/content/projects.ts`), zodat ik zelf projecten kan toevoegen of aanpassen zonder componenten aan te raken.

---

## 4. Het 3D-concept

De hele site is één doorlopende 3D-reis, gebouwd op de techniek van mijn eigen project **AetherGrid** (foto's die met AI-diepteschatting veranderen in 3D-deeltjeswolken).

### Hero: ik, als deeltjeswolk
- De site opent met een **portretfoto van mij die tot leven komt als 3D-wolk van tienduizenden lichtdeeltjes**
- De diepte komt uit een **vooraf berekende depth map** (een grijswaarden-afbeelding die ik aanlever, `public/hero/portrait.jpg` + `public/hero/portrait-depth.png`). Voer géén AI-model live uit op de site; dat is voor de performance.
- De deeltjes reageren op de muis: ze wijken uit rond de cursor en vloeien daarna terug (zoals zand of rook)
- Bij het scrollen valt het portret uiteen en stromen de deeltjes weg in de ruimte
- Daarnaast: mijn naam in grote typografie en de kernzin. Scroll-indicator.
- Totdat ik mijn eigen foto aanlever: gebruik een placeholder-portret met een gegenereerde depth map.

### De reis: van deeltjes naar netwerk
- De deeltjes uit de hero stromen samen tot een **sterrenstelsel / netwerk van lichtpunten**
- De camera beweegt mee op scroll (scroll-driven camera path, met inertia)
- Elk groot lichtpunt (node) is één van mijn projecten, verbonden met dunne lijnen van licht
- **Hover:** node licht op, projectnaam verschijnt naast de cursor
- **Klik:** de camera vliegt naar de node, de rest van de scène vervaagt en er opent een projectpaneel (2D-overlay in HTML, editoriale opmaak)
- Elke node heeft een eigen vorm/gedrag dat past bij het project (zie projecten)

---

## 5. Secties

1. **Hero:** zie hierboven.
2. **Mijn verhaal:** een korte, visuele overgang van sales/accountmanagement naar AI. Boodschap: *dezelfde skills, een krachtiger gereedschap.* Maximaal 3–4 korte zinnen, groot gezet, regel voor regel in beeld scrollend.
3. **Projecten (de kern):** het netwerk met projectnodes, plus projectpanelen (structuur hieronder).
4. **Wat ik kan:** drie clusters, gevisualiseerd als drie kleine deeltjesformaties of bewegende woordwolken, **geen** saaie lijst of progress bars:
   - *AI & automatisering:* LLM's, prompt engineering, AI-guardrails, agents, on-device AI (ONNX), [aanvullen]
   - *Bouwen:* React, TypeScript, Three.js, GLSL/GPGPU-shaders, Python, SwiftUI, Web Audio, [aanvullen]
   - *Business:* klantbehoefte vertalen naar oplossingen, stakeholders meenemen, presenteren, onderhandelen, [aanvullen]
5. **Hoe ik werk:** 4 stappen: *Luisteren → Ontwerpen → Bouwen → Opleveren & verbeteren*. Elk met één zin uitleg.
6. **Contact:** grote, uitnodigende call-to-action (*"Laten we kijken wat AI voor jou kan doen."*), e-mail [e-mail], LinkedIn [url], eventueel Calendly [url]. De deeltjes komen hier samen tot een rustige afsluiting.

### Structuur van een projectpaneel
- Titel + one-liner
- Het idee / het probleem (in begrijpelijke taal)
- Wat ik gebouwd heb
- Mijn rol
- Tech (als tags)
- De uitdaging en hoe ik die heb opgelost
- Resultaat / impact
- Links (demo, video, GitHub, App Store)
- Visueel element (video of interactieve demo, per project hieronder)
- Knop "Volgend project" en sluitknop (ook met Escape)

---

## 6. Projecten (content)

### Project 1: AetherGrid, foto's als muziekgestuurde 3D-sculpturen
- **One-liner:** Een webapp die gewone foto's verandert in levende 3D-wolken van licht die op muziek bewegen.
- **Het idee:** Een foto is plat en stil. AetherGrid geeft hem diepte en beweging: elk beeld wordt een sculptuur van licht die je kunt verkennen en die reageert op muziek.
- **Wat ik gebouwd heb:** Een AI-model schat de diepte van de foto. Honderdduizenden deeltjes bouwen daarmee een 3D-versie van het beeld op. De deeltjes reageren in realtime op muziek: de bas laat ze pulseren, beats sturen schokgolven en trails tekenen beweging na. De gebruiker vliegt vrij door de scène, kiest een look (zand, solid, bloom, spiegeling) en legt het resultaat vast als video of exporteert het als 3D-model.
- **Mijn rol:** concept, interactieontwerp en ontwikkeling.
- **Tech:** React, TypeScript, Three.js, GPGPU-shaders, ONNX (on-device AI in een web worker), Web Audio API
- **Uitdaging:** Honderdduizenden deeltjes vloeiend laten bewegen in de browser, en de overgang van foto naar 3D natuurlijk laten voelen in plaats van abrupt. De AI draait volledig lokaal in de browser, dus foto's verlaten het apparaat van de gebruiker niet.
- **Resultaat:** [bijv. aantal deeltjes op 60 fps, gebruikers, reacties]
- **Links:** [demo] · [video] · [GitHub]
- **Node in de scène:** een pulserende wolk die zacht meebeweegt op een ritme
- **Visueel in paneel:** autoplay-video (zonder geluid, met geluidsknop) van een foto die uiteenvalt in deeltjes: `public/projects/aethergrid.mp4`

### Project 2: DNR Recherche, een AI-gedreven Nederlandse recherchesimulatie
- **One-liner:** Een recherchesimulatie waarin je als rechercheur een zaak oplost door verdachten en getuigen te verhoren die door AI gespeeld worden.
- **Het idee:** Je begint zonder voorkennis, met alleen een zakelijke GMS-melding en een BVH-mutatie. Je bouwt je dossier zelf op met veldwerk: plaats delict onderzoeken, buurtonderzoek doen, registers checken, camerabeelden opvragen en NFI-onderzoek aanvragen. Wat je vindt gebruik je in verhoren. Een verhoor open je met bewijs, met een getuigenconfrontatie of met empathie. Aan het eind toetst een debrief je aanpak aan het Wetboek van Strafvordering.
- **Wat ik gebouwd heb:** Een volledig product, van spelregels tot app:
  - Python-backend met een strikte scheiding tussen spelregels, feitselectie, juridische toetsing en taalmodel
  - Een "zero-leak"-poortwachter, zodat de AI nooit verborgen feiten verraadt
  - 60 handgeschreven zaken in een eigen JSON-schema, verdeeld over vijf niveaus
  - Web-frontend plus een native iOS-app (SwiftUI) met in-app aankopen en spraak
  - Geautomatiseerde playtests met AI-spelers die elk een eigen persona hebben, met rapporten en metrieken per versie
- **Mijn rol:** [bijv. concept, game design, schrijven van de zaken, architectuur en ontwikkeling]
- **Tech:** Python, LLM's, prompt engineering, AI-guardrails, JSON-schema's, SwiftUI, StoreKit, spraakherkenning, geautomatiseerd testen met AI-agents
- **Uitdaging:** Een taalmodel laten improviseren als een geloofwaardige verdachte zonder dat het vals speelt of feiten weggeeft. De oplossing: de AI bepaalt niet zelf wat waar is. Een eigen engine bepaalt welke feiten vrijkomen, en de poortwachter controleert elk antwoord.
- **Zakelijke vertaling (tonen als uitgelichte zin):** *"Dezelfde technieken gebruik ik om bedrijfs-chatbots betrouwbaar en veilig te maken: geen gelekte informatie, geen verzonnen antwoorden."*
- **Resultaat:** [bijv. live in de App Store, aantal spelers/downloads, aantal playtests, verbetering tussen versies]
- **Links:** [App Store] · [webversie] · [video]
- **Node in de scène:** een strakke, geometrische vorm (bijv. een kristal of dossiermap van lijnen), koeler van tint, met een "verhoorlamp"-lichtkegel
- **Visueel in paneel:**
  1. Een geanimeerd verhoorfragment in chatstijl, waarin een verdachte breekt onder bewijs (tekst die getypt verschijnt)
  2. Een architectuurdiagram als vier gekoppelde blokken (spelregels → feitselectie → juridische toetsing → taalmodel) met de poortwachter ertussen, met een animatie van een "feit" dat wordt tegengehouden

### Project 3: [Naam]
[Zelfde structuur, aanvullen]

---

## 7. Kwaliteitseisen

- **Performance:** 60 fps op een gemiddelde laptop. Lazy load de 3D-scène, gebruik instancing / buffer geometry voor deeltjes, beperk de pixel ratio (max 2), pauzeer rendering als de tab niet zichtbaar is. Gebruik drei's `PerformanceMonitor` om het aantal deeltjes automatisch te verlagen op zwakkere apparaten.
- **Mobiel:** vereenvoudigde 3D-versie (minder deeltjes, geen postprocessing, tap in plaats van hover). Alle content blijft bereikbaar.
- **Toegankelijkheid:** respecteer `prefers-reduced-motion` (dan statische of minimale animatie). Alle projectinformatie staat ook als gewone, leesbare HTML naast de canvas, zodat de site zonder 3D-interactie werkt. Toetsenbordnavigatie door projecten.
- **Laadscherm:** stijlvolle laadanimatie (bijv. een teller of deeltjes die samenkomen) terwijl de 3D-scène laadt
- **SEO:** goede meta tags, Open Graph-afbeelding, semantische HTML
- **Code:** nette mappenstructuur, componenten per sectie, shaders in aparte `.glsl`-bestanden, geen ongebruikte dependencies

---

## 8. Bouwvolgorde (één stap per keer)

1. **Fundament + hero:** project opzetten, stijl (fonts, kleuren, grain, cursor, smooth scroll) en de deeltjes-portrethero met muisinteractie. *Hier moet het "wow"-gevoel zitten; pas doorgaan als het echt goed is.*
2. **De reis:** portret valt uiteen bij scroll, deeltjes vormen het netwerk, scroll-driven camera.
3. **Projecten:** nodes met hover/klik, camera-vlucht en de projectpanelen met de content uit `projects.ts`.
4. **Overige secties:** verhaal, skills, werkwijze, contact.
5. **Afwerking:** mobiel, reduced motion, laadscherm, performance, SEO, deploy naar Vercel.
