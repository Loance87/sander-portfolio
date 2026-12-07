# Signature-momenten Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** De vier signature-momenten (reis, verhaal, werkwijze, contact-finale) plus de polish uit de spec bouwen, zonder nieuw deeltjessysteem of nieuwe dependencies.

**Architecture:** Alles hangt aan de bestaande gedeelde `scrollState` en de FBO-sim in `ParticlePortrait.tsx`. De reis en de finale zijn shader- en uniform-uitbreidingen van die sim. Verhaal en werkwijze zijn DOM/GSAP-secties met ScrollTrigger `scrub`. Kleine pure rekenfuncties staan in één dependency-vrij bestand, zodat ze met Node getest kunnen worden.

**Tech Stack:** Next.js 15, React 19, R3F 9, three 0.174, eigen GLSL, GSAP 3 + ScrollTrigger, Lenis, Tailwind 4, Zustand. Node 22.14 (`--experimental-strip-types` voor de tests).

**Spec:** `docs/superpowers/specs/2026-12-07-signature-moments-design.md`

## Global Constraints

- Geen nieuwe dependencies (ook geen testframework).
- Geen tweede deeltjessysteem: de reis en de finale gebruiken de portretdeeltjes.
- `prefers-reduced-motion` en zonder JS: alle tekst staat volledig in beeld (opacity 1), er draait geen scrub-animatie.
- Mobiel (<768px): geen pinning die het scrollen kaapt.
- Kwaliteitsniveaus `high`/`medium`/`low` blijven werken. Bij `low` blijft postprocessing uit.
- Expertise-sectie (`SkillsSection.tsx`) inhoudelijk ongewijzigd.
- Verhaal-copy exact zoals in de spec (§2, NL en EN).
- Beweging blijft "met gewicht": damping en easing, geen harde sprongen.
- `npm run typecheck` en `npm run build` zijn groen na elke taak.

## Review Focus

1. **Snel scrollen of springen via de nav** (bijvoorbeeld "Contact" vanuit de hero): de deeltjes vliegen in één vloeiende beweging naar de finale, zonder dat ze in het netwerk blijven hangen of flitsen. → visuele check in Task 6, stap 7.
2. **Taalwissel NL↔EN halverwege het verhaal**: de woordspans worden opnieuw opgebouwd en de scrub blijft werken, zonder woorden die op 0.15 opacity blijven staan. → Task 2, stap 5.
3. **Window resize of rotatie op mobiel**: het werkwijze-pad wisselt tussen horizontaal en verticaal, en ScrollTrigger herberekent zich. → Task 3, stap 5.
4. **Projectpaneel openen in netwerkstand**: de finale-uniform blijft 0 en het paneel-dimmen (`uSceneDim` 0.24) werkt nog. → Task 6, stap 7.
5. **Reduced motion aan**: de reis springt direct naar het doel, het verhaal staat volledig, het pad is volledig getekend en de finale staat stil op zijn plek. → elke taak heeft een stap met reduced-motion-check.

---

### Task 1: Pure helpers met test

**Files:**
- Create: `src/lib/signature.ts`
- Create: `src/lib/signature.test.ts`

**Interfaces:**
- Produces:
  - `transitBoost(s: number): number`: 0 buiten [0.2, 0.7], een vloeiende piek (smoothstep omhoog/omlaag) met 1.0 tussen 0.35 en 0.55.
  - `finaleProgress(contactTop: number, viewportH: number): number`: 0 als de bovenkant van de contactsectie op `viewportH` (onderrand) staat, 1 als die op `0.35 * viewportH` staat, lineair en geclamped op [0,1].
  - `finalePoint(i: number, count: number, r1: number, r2: number): [number, number, number]`: punt `i` op een liggende horizon-ellips. Middelpunt `(0, -0.35, -2.0)`, radius x `2.6`, radius y `0.55`. Jitter: `(r1-0.5)*0.18` radiaal en `(r2-0.5)*0.35` in z. De hoek is `i/count * 2π`.
- Het bestand mag niets importeren (zodat Node het direct kan draaien).

- [ ] **Step 1: Write the failing test** in `src/lib/signature.test.ts` met `node:test` en `node:assert/strict`:
  - `transitBoost(0) === 0`, `transitBoost(0.45) === 1`, `transitBoost(0.9) === 0`, `0 < transitBoost(0.28) < 1`
  - `finaleProgress(900, 900) === 0`, `finaleProgress(315, 900) === 1`, `finaleProgress(-50, 900) === 1`, `finaleProgress(2000, 900) === 0`, `finaleProgress(607.5, 900) ≈ 0.5` (±1e-6)
  - `finalePoint(0, 100, 0.5, 0.5)` geeft `[2.6, -0.35, -2.0]` (±1e-6); `finalePoint(25, 100, 0.5, 0.5)[1] ≈ 0.2` (±1e-6)
- [ ] **Step 2: Run** `node --experimental-strip-types --test src/lib/signature.test.ts`. Expected: FAIL (module heeft geen exports).
- [ ] **Step 3: Implement** de drie functies in `src/lib/signature.ts`.
- [ ] **Step 4: Run** hetzelfde commando. Expected: alle tests PASS.
- [ ] **Step 5: Commit** `feat: add signature-moment math helpers`

### Task 2: Verhaal: groot en gescrubd

**Files:**
- Modify: `src/content/site.ts` (`story.lines` in `nl` en `en`)
- Modify: `src/components/sections/StorySection.tsx`

**Interfaces:**
- Consumes: niets uit andere taken.

- [ ] **Step 1:** Vervang `story.lines` in NL en EN door de exacte copy uit spec §2.
- [ ] **Step 2:** Herbouw de layout naar één brede kolom: eyebrow, kop (bestaande stijl) en daaronder de drie zinnen als `<p>` in `font-serif`, met `text-[clamp(2rem,4.2vw,3.8rem)] leading-[1.08] tracking-[-0.02em]` en ruime verticale afstand. Splits elke zin met `line.split(" ")` in `<span data-story-word>` met een spatie ertussen. Kies per zin één sleutelwoord en zet dat in `italic text-[var(--accent-amber)]`, via een index in de component (niet in de content).
- [ ] **Step 3:** Animatie: alleen als `!reducedMotion`, binnen `gsap.context`. `gsap.fromTo("[data-story-word]", {opacity: 0.15}, {opacity: 1, stagger: 0.04, ease: "none", scrollTrigger: {trigger: sectionRef.current, start: "top 75%", end: "bottom 60%", scrub: 0.6}})`. De beginwaarde staat niet in CSS, zodat de tekst zonder JS volledig zichtbaar is. Voeg `locale` toe aan de deps van het effect.
- [ ] **Step 4: Run** `npm run typecheck`. Expected: geen fouten.
- [ ] **Step 5: Verify** in het browserpaneel op 1440×900 en 390×844:
  - Bij scrollen lichten de woorden op.
  - Wissel NL→EN midden in de sectie: de scrub werkt nog en er blijven geen woorden dof hangen.
  - Met reduced motion staat alles volledig zichtbaar.
- [ ] **Step 6: Commit** `feat: large scrubbed story section with shorter copy`

### Task 3: Werkwijze: één pad

**Files:**
- Modify: `src/components/sections/ProcessSection.tsx`

**Interfaces:**
- Consumes: niets uit andere taken.

- [ ] **Step 1:** Desktop (`md:` en hoger): een `relative` container met één `<svg aria-hidden="true" preserveAspectRatio="none">` over de volle breedte. Het pad is een zachte golf (vorm naar keuze van de builder), met `stroke="var(--accent-amber)"`, dunne lijn en `vectorEffect="non-scaling-stroke"`. De `<ol>` blijft. De vier `<li>` staan afwisselend boven en onder het pad, op verschillende hoogtes, elk met een klein rond amberen punt op het pad.
- [ ] **Step 2:** Mobiel: het pad wordt een verticale lijn (`<span>` van 1px) langs de linkerrand. De `<li>` staan eronder gestapeld met hun punt op die lijn. Dezelfde `<ol>` werkt met responsive classes; render geen tweede lijst.
- [ ] **Step 3:** Animatie, alleen als `!reducedMotion`, met `gsap.matchMedia()` voor desktop en mobiel apart:
  - Desktop: stel `strokeDasharray` en `strokeDashoffset` in op `getTotalLength()` en scrub de offset naar 0 (`start: "top 70%"`, `end: "bottom 70%"`, `scrub: 0.6`).
  - Mobiel: scrub de verticale lijn via `scaleY` (origin top).
  - Punten: elk punt gaat van opacity 0.25 naar 1 via een trigger op de eigen `<li>` (`start: "top 65%"`).
  - Bij reduced motion is alles volledig getekend en op opacity 1.
- [ ] **Step 4: Run** `npm run typecheck`. Expected: geen fouten.
- [ ] **Step 5: Verify** op 1440×900 en 390×844:
  - De lijn tekent zich mee met het scrollen en de punten lichten op.
  - Resize van 1440 naar 390 en terug: de layout wisselt en de scrub klopt nog.
  - Reduced motion: alles staat statisch volledig.
- [ ] **Step 6: Commit** `feat: process section as a single drawn path`

### Task 4: Polish

**Files:**
- Modify: `src/components/three/shaders/jellyfishFragment.glsl:21-22`
- Modify: `src/components/three/ConstellationNetwork.tsx:474-488`
- Modify: `src/components/sections/JourneySection.tsx` (de projectknoppen-`nav`)

**Interfaces:**
- Consumes: niets uit andere taken.

- [ ] **Step 1:** Jellyfish: vervang `cyanTint` door de warme tint `warmTint = vec3(0.85, 0.65, 0.42)` en verlaag de mix van 0.18 naar 0.12.
- [ ] **Step 2:** Netwerklabels: vermenigvuldig de berekende label-opacity met `1 - smoothstep(0.15, 0.3, editorialDepth)`. Zet `style.visibility` op `"hidden"` als de opacity onder 0.01 komt, en anders op `"visible"`.
- [ ] **Step 3:** Projectknoppen:
  - Vervang de pil-stijl (`rounded-full`, rand rondom, achtergrond, `backdrop-blur`) door een editoriale rij met alleen `border-b border-[var(--border-hairline)]`.
  - Het nummer staat in amber `tabular-nums`, de titel in `font-serif normal-case text-base md:text-lg tracking-normal`.
  - Bij hover worden de rand en de titel amber.
  - Handlers en `min-h-[44px]` blijven. Mobiel houdt de grid met 2 kolommen.
- [ ] **Step 4: Run** `npm run typecheck`. Expected: geen fouten.
- [ ] **Step 5: Verify:**
  - Hero: geen cyaan meer.
  - Scroll naar Verhaal en Expertise: geen spooklabels achter de tekst.
  - Netwerk: de knoppenrij oogt editoriaal en hover werkt.
- [ ] **Step 6: Commit** `style: warm jellyfish, hide network labels in editorial, editorial project row`

### Task 5: De reis: zichtbare stroom

**Files:**
- Modify: `src/components/three/shaders/simVelocity.glsl`
- Modify: `src/components/three/shaders/particleVertex.glsl`, `src/components/three/shaders/particleFragment.glsl`
- Modify: `src/components/three/ParticlePortrait.tsx` (uniforms in de material-setup rond regel 187, `useFrame` rond 629/657)

**Interfaces:**
- Consumes: `transitBoost(s)` uit `src/lib/signature.ts` (Task 1).
- Produces: uniform `uTransit: float` op `velMat` en `particleMat`.

- [ ] **Step 1:** Voeg `uTransit` toe aan beide materials (start 0). Zet in `useFrame` `uTransit = transitBoost(scrollState.smooth)` op beide.
- [ ] **Step 2:** `simVelocity.glsl`, dissolve-blok:
  - Verlaag de −z-duw met de factor `(1.0 - uTransit * 0.7)`.
  - Voeg een stroming naar de netwerkdoelen toe: `vel += normalize(targetPos - pos + 1e-4) * uTransit * 1.6 * dt`, naast de bestaande curl. Zo trekken de deeltjes als een lint mee met het camerapad in plaats van achter de camera te verdwijnen.
- [ ] **Step 3:** Shaders:
  - `particleVertex.glsl`: puntgrootte `*= 1.0 + uTransit * 0.9`, en geef `uTransit` door als varying.
  - `particleFragment.glsl`: alpha en helderheid `*= 1.0 + uTransit * (0.6 + clamp(vSpeed * 0.15, 0.0, 0.8))`, zodat er lichtstrepen ontstaan.
  - Houd de bloom-drempel (0.65) in gedachten: niet alles moet oplichten.
- [ ] **Step 4: Run** `npm run typecheck`. Expected: geen fouten.
- [ ] **Step 5: Verify** op 1440×900 met screenshots bij runway-progress `0.2`, `0.35`, `0.5` en `0.65` (`window.scrollTo(0, runwayMax * p)`):
  - Op elk punt is zichtbaar licht "onderweg".
  - De interlude-kop blijft leesbaar.
  - Herhaal op 390×844 en met reduced motion (springt direct naar het doel).
- [ ] **Step 6: Verify:** fps voor en na op progress 0.45 met het Performance-paneel. Geen merkbare daling.
- [ ] **Step 7: Commit** `feat: visible particle stream during journey`

### Task 6: Contact: deeltjes-finale

**Files:**
- Modify: `src/lib/scrollState.ts` (veld `finale: 0`)
- Modify: `src/components/ui/SmoothScrollProvider.tsx` (`syncScroll`, rond regel 90)
- Modify: `src/app/page.tsx` (wrapper-gradient)
- Modify: `src/components/three/ParticlePortrait.tsx` (finale-textuur naast `targetData` rond regels 273/348/406/452; uniforms; dim rond 654)
- Modify: `src/components/three/shaders/simVelocity.glsl`
- Modify: `src/components/three/CameraRig.tsx`
- Modify: `src/components/three/ConstellationNetwork.tsx` (dim-factoren regels 480 en 662)

**Interfaces:**
- Consumes: `finaleProgress` en `finalePoint` (Task 1); `uTransit` (Task 5) blijft bestaan.
- Produces: `scrollState.finale: number` (0..1); uniforms `uFinaleTex: sampler2D`, `uFinale: float` en `uFinaleScaleX: float` op `velMat`.

- [ ] **Step 1:** Voeg `scrollState.finale` toe. In `syncScroll` krijgt het de waarde `finaleProgress(contactEl.getBoundingClientRect().top, window.innerHeight)`. Ontbreekt `#contact`, dan 0.
- [ ] **Step 2:** `page.tsx`: haal `ContactSection` uit de gradient-wrapper en zet die direct erna in een eigen `relative z-20` zonder achtergrond. Laat de wrapper eindigen op `to-transparent`, zodat de overgang naar Contact zacht verloopt. Check visueel dat Expertise en Werkwijze er hetzelfde uitzien.
- [ ] **Step 3:** `ParticlePortrait`:
  - Vul `finaleData` (Float32Array, `count*4`) in dezelfde lus als `targetData`, met `finalePoint(i, count, Math.random(), Math.random())` en `w = mask`.
  - Maak er `uFinaleTex` van via `makeFloatTex`.
  - Zet `uFinale` in `useFrame` gedempt (`damp`, factor 3.5) naar `scrollState.finale`, of direct bij reduced motion.
  - Zet `uFinaleScaleX` op `1.0` op desktop en `0.55` onder 768px.
- [ ] **Step 4:** `simVelocity.glsl`:
  - Lees `finalePos` uit `uFinaleTex` en vermenigvuldig `finalePos.x` met `uFinaleScaleX`.
  - Bereken `desiredPos = mix(mix(homePos, targetPos, uNetworkForm), finalePos, uFinale)`. Dat geldt voor de reduced-motion-tak én de normale tak.
  - De spring wordt `mix(springStrength, 3.2, uFinale)`.
- [ ] **Step 5:** Dim en camera:
  - Portret: `editorialDim = mix(1 - editorialDepth*0.68, 1.0, finale)`.
  - `ConstellationNetwork`: vermenigvuldig de dim op beide plekken met `(1 - finale)`.
  - `CameraRig`: is er geen actief project, blend dan `tempPos` en `tempLook` met `scrollState.finale` naar pos `(0, 0, 2.4)` en look `(0, -0.3, -2.0)`.
- [ ] **Step 6: Run** `npm run typecheck`. Expected: geen fouten.
- [ ] **Step 7: Verify:**
  - 1440×900, scroll naar Contact: de horizon-ellips vormt zich rustig achter en onder de kop, en de tekst blijft goed leesbaar.
  - Klik "Contact" in de nav vanuit de hero: één vloeiende vlucht, geen flits.
  - Terug omhoog scrollen: de deeltjes keren netjes terug naar het netwerk.
  - Open een project in netwerkstand: de finale blijft 0 en het paneel dimt de scène zoals voorheen.
  - Herhaal op 390×844 en met reduced motion.
- [ ] **Step 8: Commit** `feat: particle finale behind contact`

### Task 7: Eindcontrole

- [ ] **Step 1: Run** `node --experimental-strip-types --test src/lib/signature.test.ts`. Expected: PASS.
- [ ] **Step 2: Run** `npm run typecheck`, daarna `npm run build`. Expected: beide groen.
- [ ] **Step 3:** Volledige scroll van boven naar onder op 1440×900 en 390×844, met screenshots per sectie. Vergelijk met de spec-goals 1–5.
- [ ] **Step 4:** Console: geen nieuwe errors naast de bekende unmount-warning (open punt in de spec).
