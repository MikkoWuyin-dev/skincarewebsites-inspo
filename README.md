# Skin in Motion — skincare landing-page inspiration

A verified research dossier of **46 skincare and beauty landing pages** with outstanding
motion, interaction and art direction — benchmarked against [honeydew.com](https://www.honeydew.com/),
with **African and Nigerian brands surfaced throughout**.

**Open the gallery:** `index.html` (or run `python3 -m http.server 8000` and visit `/`).

---

## What this is

| | |
|---|---|
| **Pages reviewed** | 46 |
| **Award winners** | 11 (Awwwards SOTD / Honorable Mention) |
| **African / Nigerian** | 10 |
| **Clinical / assessment-led** | 10 (teledermatology, prescription, diagnostics) |
| **Tiering** | Tier 1 (13) · Tier 2 (19) · Tier 3 (14) |
| **Verified** | Dec 2026 — every URL checked against the live site, an award entry, or a design-gallery listing |

Each entry carries a full teardown:

- **Motion & interaction** — exactly what moves, what triggers it, and why it lands
- **Art direction** — palette (with hex swatches), typography, photography register
- **Copy & voice** — the actual lines that do the work
- **Build notes** — platform, stack, and what is realistically copyable
- **Honest status flags** — dead, archived or redirected sites are labelled, not hidden

## Structure

```
index.html            the gallery: masthead, filters, cards, detail panel, motion lab
src/data.js           the research dataset (46 entries, all copy + links)
assets/styles.css     design system, scroll reveals, responsive + reduced-motion support
assets/app.js         filtering, detail panel, IntersectionObserver reveals, motion lab
assets/img/           reference imagery (label-honest: screenshot / hero / design / product / photo)
```

## Running it

No build step, no dependencies:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

## Reading the tiers

- **Tier 1 — beats the benchmark.** Match Honeydew's scroll storytelling *and* add an
  interaction layer it doesn't have (WebGL, custom cursor, page transitions, explorable space).
- **Tier 2 — strong, and instructive.** Excellent art direction or one category-defining idea,
  often on a mainstream stack (Shopify / Framer). The most realistic models to copy.
- **Tier 3 — worth a look on purpose.** African/Nigerian market context, adjacent categories
  (fragrance, haircare), or cautionary tales.

### The clinical cluster

Ten entries are tagged `cluster: clinical` — the assessment-led, teledermatology and
prescription-skincare cohort adjacent to [acniret.com](https://www.acniret.com/): Curology,
Ro Derm, Dermatica, Skin + Me, Agency, Musely, Typology, Renude, Hims and Uncover Skincare.
Filter to them with the **Clinical / assessment-led** chip in the gallery.

These sites are the counter-example to everything else in the file: they win on typography
and photography discipline rather than motion. See *What the research says* for why.

## Verification notes

Three findings that change how you should read the usual "best skincare websites" listicles:

1. **Garoa Skincare** — a multi-award winner (Awwwards SOTD, Developer Award, Mobile Excellence)
   whose live site now returns HTTP 500. The award entry is the surviving archive.
2. **MILU** — `meetmilu.com` no longer serves the award-winning store; the Awwwards capture is all
   that remains.
3. **Haeckels** — `haeckels.co.uk` now resolves to **Dulcie**, the successor brand from the same
   founder. The design language survives; the brand name does not.
4. **Dermatica** is closing its US operations in December 2026 while continuing in the UK —
   a reminder that design quality and market fit are separate problems.
5. **Apostrophe** was acquired by Hims & Hers for a reported $190M in 2021, then shut down in
   March 2025 and folded into the main platform. It is not in the dataset as a live site.

Two corrections to claims repeated across design galleries: **TrueKind** is listed as Webflow in
several directories, but its own asset paths (`_ipx`, Prismic) show a Next.js + Prismic build; and
**Beauty in STEM**'s own site is the cited `beautyinstem.com` — an earlier draft of this research
mapped that entry's Awwwards URL to the Nymphai entry, which the dataset now separates correctly.

### Image honesty

Reference imagery is labelled by type because capturing live animated sites is not possible from
this environment:

- `screenshot` — a capture of the live site UI
- `hero` — a hero or OG image published by the site itself
- `design` — a design or awards capture
- `product` / `photo` — brand product or editorial photography, **not** the UI

Where an image is a product shot rather than a UI capture, the card and panel say so.

## Headline findings

1. **Motion is no longer the differentiator — pacing is.** The sites that beat Honeydew
   (Beauty in STEM, Dieux, rhode) mostly *withhold* motion and let one idea occupy each viewport.
2. **The strongest 2026 site is small, Italian and specific.** Nymphai Cosmetics sells donkey milk
   through Greek myth and 3D product theatre inside a Shopify cart.
3. **Africa's advantage is provenance, and it is being left on the table.** Koba (safou oil),
   Epara (marula/moringa) and TWYG (totarol) each build a world around one regional active and win
   awards doing it. Oríki, R&R and DANG own equally strong material and present it as a product grid.
4. **3D only works when it replaces a gallery.** Skinfinity's 2018 WebGL now reads as a period piece;
   CREMERI's layered stills still look current.
5. **The most copyable effects are a loader, a mask wipe, a magnetic button and a word rise** —
   80% of perceived craft for 5% of the budget. All six are demonstrated live in the gallery's
   **Motion Lab**.
6. **Clinical sites win on a typeface, not on animation.** The assessment-led cohort is nearly
   motionless. Curology's Skintype, Dermatica's journal-footnote typeface and Pentagram's
   condition tags do the work. For a prescription service, credibility *is* the aesthetic.
