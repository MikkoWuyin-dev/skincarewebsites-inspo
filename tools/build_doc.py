#!/usr/bin/env python3
"""Build the 'Skin in Motion' research document from src/data.js.
Output: research.docx  (uploaded to Drive as a Google Doc) + research.md (plain fallback)
Everything is derived from the same dataset the gallery renders, so the two can never drift.
"""
import json, re, subprocess, os
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # repo root
ROOT = REPO

# ---------------------------------------------------------------- dataset
JS = """
const fs=require('fs');const sb={window:{}};
new Function('window', fs.readFileSync('src/data.js','utf8'))(sb.window);
process.stdout.write(JSON.stringify(sb.window.SITES));
"""
SITES = json.loads(subprocess.check_output(["node", "-e", JS], cwd=ROOT).decode())

TIER_ORDER = [("top", "Tier 1 — pages that beat the benchmark"),
              ("strong", "Tier 2 — strong, and instructive"),
              ("watch", "Tier 3 — worth a look on purpose")]
TIER_BLURB = {
    "top": "Matches Honeydew's scroll storytelling and adds an interaction layer it does not have — WebGL, a bespoke cursor, page transitions, an explorable space.",
    "strong": "Excellent art direction or one category-defining idea, usually on a mainstream stack. The most realistic models to copy.",
    "watch": "African/Nigerian market context, adjacent categories (fragrance, haircare), or cautionary tales — worth a look on purpose.",
}
STATUS_NOTE = {
    "offline": "Site was returning HTTP 500 when checked in Dec 2026 — the awards entry is the surviving archive.",
    "archived": "The original URL no longer serves this store; the awards capture is all that remains.",
    "redirected": "The original domain now redirects to a successor brand.",
    "intermittent": "The site was intermittently unavailable when checked.",
    "case-study": "The live site is offline; this is the case study / awards entry.",
    "benchmark": "The reference site for this brief.",
    "live": "",
}
AFRICAN = {"Nigeria", "Pan-African"}

# ---------------------------------------------------------------- doc helpers
INK = RGBColor(0x1E, 0x1A, 0x16)
CLAY = RGBColor(0x8C, 0x4F, 0x38)
STONE = RGBColor(0x6B, 0x64, 0x5C)

doc = Document()

# page + base styles
for s in doc.sections:
    s.top_margin = s.bottom_margin = Inches(0.9)
    s.left_margin = s.right_margin = Inches(1.0)

st = doc.styles["Normal"]
st.font.name = "Georgia"
st.font.size = Pt(10.5)
st.font.color.rgb = INK
st.paragraph_format.space_after = Pt(8)
st.paragraph_format.line_spacing = 1.25

for name, size, color, bold in [("Heading 1", 22, INK, False), ("Heading 2", 15, INK, True),
                                ("Heading 3", 12, CLAY, True)]:
    h = doc.styles[name]
    h.font.name = "Georgia"
    h.font.size = Pt(size)
    h.font.bold = bold
    h.font.color.rgb = color
    h.paragraph_format.space_before = Pt(18 if name != "Heading 1" else 6)
    h.paragraph_format.space_after = Pt(6)


def para(text=None, style=None, size=None, bold=False, italic=False,
         color=None, space_after=None, align=None, caps=False):
    p = doc.add_paragraph(style=style)
    if text:
        r = p.add_run(text)
        r.bold, r.italic = bold, italic
        if size:
            r.font.size = Pt(size)
        if color:
            r.font.color.rgb = color
        if caps:
            r.font.all_caps = True
    if space_after is not None:
        p.paragraph_format.space_after = Pt(space_after)
    if align:
        p.alignment = align
    return p


def rich(p, chunks):
    """chunks: list of (text, dict(bold,italic,url,color,size))"""
    for text, opt in chunks:
        if opt.get("url"):
            add_hyperlink(p, opt["url"], text, size=opt.get("size"), bold=opt.get("bold"))
        else:
            r = p.add_run(text)
            r.bold = opt.get("bold", False)
            r.italic = opt.get("italic", False)
            if opt.get("size"):
                r.font.size = Pt(opt["size"])
            if opt.get("color"):
                r.font.color.rgb = opt["color"]
    return p


def add_hyperlink(paragraph, url, text, size=None, bold=False):
    part = paragraph.part
    r_id = part.relate_to(
        url,
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
        is_external=True)
    hl = OxmlElement("w:hyperlink")
    hl.set(qn("r:id"), r_id)
    run = OxmlElement("w:r")
    rPr = OxmlElement("w:rPr")
    c = OxmlElement("w:color"); c.set(qn("w:val"), "8C4F38"); rPr.append(c)
    u = OxmlElement("w:u"); u.set(qn("w:val"), "single"); rPr.append(u)
    if bold:
        rPr.append(OxmlElement("w:b"))
    if size:
        sz = OxmlElement("w:sz"); sz.set(qn("w:val"), str(int(size * 2))); rPr.append(sz)
    run.append(rPr)
    t = OxmlElement("w:t"); t.text = text; t.set(qn("xml:space"), "preserve")
    run.append(t)
    hl.append(run)
    paragraph._p.append(hl)


def rule():
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(10)
    pPr = p._p.get_or_add_pPr()
    b = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single"); bottom.set(qn("w:sz"), "4")
    bottom.set(qn("w:space"), "1"); bottom.set(qn("w:color"), "D8CFC2")
    b.append(bottom); pPr.append(b)


def eyebrow(text):
    p = para(text, size=8.5, bold=True, color=CLAY, space_after=2)
    p.runs[0].font.all_caps = True
    return p


def label_value(label, value):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.left_indent = Inches(0.0)
    rich(p, [(label + "  ", dict(bold=True, size=9, color=CLAY)),
             (value, dict(size=10.5))])
    return p


def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    sh = OxmlElement("w:shd")
    sh.set(qn("w:val"), "clear"); sh.set(qn("w:fill"), hexcolor.replace("#", ""))
    tcPr.append(sh)


def callout(text, fill="F4EFE7"):
    t = doc.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = t.cell(0, 0)
    shade(cell, fill)
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run(text)
    r.font.size = Pt(9.5)
    r.italic = True
    r.font.color.rgb = STONE
    doc.add_paragraph().paragraph_format.space_after = Pt(2)


def is_african(s):
    return s.get("region") in AFRICAN


# ---------------------------------------------------------------- cover
para("SKIN IN MOTION", size=9, bold=True, color=CLAY, space_after=4, caps=True)
h = doc.add_paragraph()
h.paragraph_format.space_after = Pt(6)
r = h.add_run(f"{len(SITES)} skincare landing pages\nthat actually move.")
r.font.name = "Georgia"; r.font.size = Pt(30); r.font.bold = False
r.font.color.rgb = INK
para("A verified teardown of interactive skincare and beauty landing pages — benchmarked "
     "against Honeydew, with African and Nigerian brands surfaced throughout and a clinical / "
     "assessment-led cluster adjacent to acniret.com.",
     size=12, italic=True, color=STONE, space_after=14)

# stat strip
stats = [(str(len(SITES)), "pages reviewed"),
         (str(sum(1 for x in SITES if any("Awwwards" in a for a in (x.get("awards") or [])))), "Awwwards winners"),
         (str(sum(1 for x in SITES if x.get("region") in AFRICAN)), "African / Nigerian"),
         (str(sum(1 for x in SITES if x.get("cluster") == "clinical")), "clinical")]
t = doc.add_table(rows=1, cols=4)
t.alignment = WD_TABLE_ALIGNMENT.LEFT
for i, (n, lab) in enumerate(stats):
    c = t.cell(0, i)
    shade(c, "F4EFE7")
    p = c.paragraphs[0]
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(0)
    rr = p.add_run(n); rr.font.size = Pt(20); rr.font.color.rgb = CLAY
    p2 = c.add_paragraph()
    p2.paragraph_format.space_after = Pt(8)
    r2 = p2.add_run(lab); r2.font.size = Pt(8); r2.font.color.rgb = STONE
doc.add_paragraph().paragraph_format.space_after = Pt(4)
para("Compiled December 2026.", size=9, italic=True, color=STONE)

doc.add_page_break()

# ---------------------------------------------------------------- how to read
doc.add_heading("How to read this", level=1)
para("Every entry carries the same four-part teardown, so you can compare unlike brands:")
label_value("Motion & interaction", "exactly what moves, what triggers it, and why it lands.")
label_value("Art direction", "palette (hex), typography, photography register.")
label_value("Copy & voice", "the lines doing the actual work.")
label_value("Build notes", "platform, stack, and what is realistically copyable.")
para("Each block ends with links — the live site plus the awards or case-study entry, "
     "so you can see the thing that was judged even when the site has since changed.", size=9.5, color=STONE)

doc.add_heading("The three tiers", level=2)
for key, title in TIER_ORDER:
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(5)
    rich(p, [(title.split(" — ")[0] + "  ", dict(bold=True, size=10, color=CLAY)),
             (TIER_BLURB[key], dict(size=10))])

doc.add_heading("The clinical cluster", level=2)
para("Ten entries are tagged clinical — the assessment-led, teledermatology and prescription-skincare "
     "cohort adjacent to acniret.com: Curology, Ro Derm, Dermatica, Skin + Me, Agency, Musely, "
     "Typology, Renude, Hims and Uncover Skincare. They are the counter-example to the rest of the "
     "file: they win on typography and photography discipline rather than motion, because for a "
     "prescription service credibility is the aesthetic. Look for the CLINICAL tag on each entry.")

doc.add_heading("How every link was verified", level=2)
para("Every URL was checked in December 2026 against the live site, an awards entry "
     "(Awwwards / CSSDA / CSS Winner) or a curated design gallery (Siteinspire, Lapa Ninja, "
     "ecomm.design). Sites that have since died, changed owner, or stopped matching their "
     "award entry are labelled rather than quietly removed — they are often the most "
     "instructive entries in the file. Reference images are labelled by type: screenshot "
     "(live UI), design (awards capture), or product/photo (brand photography, not the UI).")

# ---------------------------------------------------------------- benchmark
doc.add_heading("The benchmark", level=1)
para("Honeydew is the reference point for this brief, so it is worth being precise about what "
     "it does and where it stops.")
bench = next((s for s in SITES if s["id"] == "honeydew"), None)
if bench:
    label_value("What it does", bench["motion"])
    label_value("Art direction", bench["art"])
    label_value("Copy", bench["copy"])
label_value("Why it is beatable",
            "Every interaction is a scroll cue — no cursor personality, no 3D, no page "
            "transitions, no hover behaviour worth remembering. That restraint is exactly the "
            "headroom the Tier 1 sites occupy.")
label_value("Build", "Webflow + CMS. A marketing team can ship it without engineers, which is "
                     "why it became the category default.")

# ---------------------------------------------------------------- entries
n = 0
for tier_key, tier_title in TIER_ORDER:
    doc.add_page_break()
    doc.add_heading(tier_title, level=1)
    para(TIER_BLURB[tier_key], size=10, italic=True, color=STONE)
    rule()

    for s in [x for x in SITES if x["tier"] == tier_key]:
        n += 1
        # heading: number + name
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(16)
        p.paragraph_format.space_after = Pt(0)
        num = p.add_run(f"{n:02d}  ")
        num.font.size = Pt(11); num.font.color.rgb = CLAY; num.bold = True
        nm = p.add_run(s["name"])
        nm.font.size = Pt(17); nm.font.color.rgb = INK

        # meta line
        meta = [s["region"], s.get("basedIn", ""), s.get("platform", ""), str(s.get("year", ""))]
        meta = [m for m in meta if m]
        pm = para(" · ".join(meta), size=8.5, color=STONE, space_after=6)
        pm.runs[0].font.all_caps = True

        if s.get("cluster") == "clinical":
            ptag = doc.add_paragraph()
            ptag.paragraph_format.space_after = Pt(6)
            rt = ptag.add_run("  CLINICAL / ASSESSMENT-LED  ")
            rt.font.size = Pt(7.5); rt.bold = True; rt.font.color.rgb = STONE
            rt.font.all_caps = True

        if is_african(s):
            ptag = doc.add_paragraph()
            ptag.paragraph_format.space_after = Pt(6)
            rt = ptag.add_run("  AFRICAN / NIGERIAN  ")
            rt.font.size = Pt(7.5); rt.bold = True; rt.font.color.rgb = CLAY
            rt.font.all_caps = True

        para(s["tagline"], size=12, italic=True, color=INK, space_after=8)

        if s["status"] != "live" and STATUS_NOTE.get(s["status"]):
            callout("⚠  " + STATUS_NOTE[s["status"]])

        if s.get("image") and os.path.exists(os.path.join(ROOT, s["image"])):
            try:
                doc.add_picture(os.path.join(ROOT, s["image"]), width=Inches(5.6))
                doc.paragraphs[-1].paragraph_format.space_after = Pt(2)
                caption = f"{s.get('imageType','image')} — {s.get('imageNote','')}".strip(" —")
                if caption:
                    para(caption, size=8, italic=True, color=STONE, space_after=10)
            except Exception as e:
                para(f"[image unavailable: {e}]", size=8, color=STONE)

        label_value("Motion & interaction", s["motion"])
        label_value("Art direction", s["art"])
        label_value("Copy & voice", s["copy"])
        if s.get("teardown"):
            label_value("Why it matters", s["teardown"])
        if s.get("buildNotes"):
            label_value("Build", s["buildNotes"])

        if s.get("palette"):
            pcol = doc.add_paragraph()
            pcol.paragraph_format.space_after = Pt(4)
            rl = pcol.add_run("PALETTE   ")
            rl.font.size = Pt(8); rl.bold = True; rl.font.color.rgb = CLAY
            for hexv in s["palette"]:
                rr = pcol.add_run("███ ")
                rr.font.size = Pt(9)
                rr.font.color.rgb = RGBColor.from_string(hexv.replace("#", "").upper())
                r2 = pcol.add_run(hexv + "   ")
                r2.font.size = Pt(8); r2.font.color.rgb = STONE

        if s.get("awards"):
            label_value("Awards & signals", " · ".join(s["awards"]))
        if s.get("stack"):
            label_value("Stack", ", ".join(s["stack"]))

        if s.get("links"):
            plink = doc.add_paragraph()
            plink.paragraph_format.space_after = Pt(2)
            rl = plink.add_run("LINKS   ")
            rl.font.size = Pt(8); rl.bold = True; rl.font.color.rgb = CLAY
            for i, l in enumerate(s["links"]):
                if i:
                    plink.add_run("   ·   ").font.color.rgb = STONE
                add_hyperlink(plink, l["url"], l["label"], size=9)

        rule()

# ---------------------------------------------------------------- findings
doc.add_page_break()
doc.add_heading("What the research says", level=1)
para("Seven patterns that came out of the sweep — the part worth reading if you only read one page.",
     italic=True, color=STONE)

FINDINGS = [
    ("Motion is no longer the differentiator — pacing is.",
     "Honeydew already owns scroll choreography. The sites that beat it mostly do so by "
     "withholding: one idea per viewport, long eases, fewer sections working harder. Beauty in "
     "STEM and Dieux out-class most WebGL sites by slowing down."),
    ("The strongest 2026 site is small, Italian and specific.",
     "Nymphai sells donkey milk through Greek myth and 3D product theatre inside a Shopify cart. "
     "It proves the challenger strategy: be more specific than a giant can afford to be. That is "
     "a positioning budget, not a dev budget."),
    ("Africa's advantage is provenance, and it is being left on the table.",
     "Koba (safou), Epara (marula and moringa) and TWYG (totarol) each build a world around one "
     "regional active and win awards or shelf space doing it. Oríki, R&R and DANG own equally "
     "strong material — cooperatives, farms, Lagos itself — and present it as a product grid. "
     "The gap is storytelling, not ingredients."),
    ("3D only works when it replaces a gallery.",
     "CREMERI, Nymphai and Garoa use WebGL to make a product rotatable where a flat JPEG used to "
     "sit. Sites that add 3D decoration to a hero age fastest: Skinfinity's 2018 WebGL now reads "
     "as a period piece."),
    ("The most copyable effect is a loader and a page transition.",
     "TrueKind's Awwwards score was driven by animation (8.8) despite weak accessibility (6.0) — "
     "and its whole system is doable in CSS plus a little JS. Loaders, mask wipes, magnetic "
     "buttons and word rises give most of the perceived craft for a fraction of a WebGL budget."),
    ("Restraint is a luxury signal.",
     "rhode, Nécessaire and Susanne Kaufmann are the most commercially valuable sites here and "
     "they barely animate anything. When a brief drifts toward spectacle, ask what the motion "
     "proves. If the answer is nothing, the money belongs in photography and type."),
    ("It is mostly Shopify and Framer.",
     "Of the awarded sites here, the majority run on Shopify (Nymphai, Beauty in STEM, Koba, "
     "TWYG, Gisou, Topicals) or Framer (Lóvi). Only the museum pieces — La Rosée, Garoa — needed "
     "a bespoke stack. A Nigerian brand can reach tier-2 quality on Shopify alone."),
]
FINDINGS.extend([
    ("Clinical sites win on a typeface, not on animation.",
     "The assessment-led cohort — Curology, Dermatica, Ro Derm, Musely — is almost motionless. "
     "What carries them is typographic and photographic discipline: Curology's Skintype, Dermatica's "
     "journal-footnote typeface, Pentagram's condition tags laid over unretouched portraits. For a "
     "prescription service, credibility is the aesthetic; motion would actively hurt."),
    ("Show the condition, and name it precisely.",
     "Musely opens its diagnostic with photographs of melasma, sun spots and acne scarring rather "
     "than a smiling model, and names each one literally. That single decision does more trust work "
     "than any amount of confidence copy — and for a Lagos hyperpigmentation brand the market is far "
     "larger than it is in California."),
])
for i, (head, body) in enumerate(FINDINGS, 1):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(0)
    rn = p.add_run(f"{i}. ")
    rn.font.size = Pt(12); rn.bold = True; rn.font.color.rgb = CLAY
    rh = p.add_run(head)
    rh.font.size = Pt(12); rh.font.bold = True
    para(body, size=10, color=INK)

# ---------------------------------------------------------------- verification
doc.add_heading("Verification notes", level=1)
para("Three findings that change how you should read the usual “best skincare websites” listicles:")
for txt in [
    "Garoa Skincare — a multi-award winner (Awwwards SOTD, Developer Award, Mobile Excellence) "
    "whose live site now returns HTTP 500. The award entry is the surviving archive.",
    "MILU — meetmilu.com no longer serves the award-winning store; the Awwwards capture is all "
    "that remains.",
    "Haeckels — haeckels.co.uk now resolves to Dulcie, the successor brand from the same founder. "
    "The design language survives; the brand name does not.",
]:
    doc.add_paragraph(txt, style="List Bullet")

para("Two corrections to claims repeated across design galleries:", bold=True, space_after=4)
for txt in [
    "TrueKind is listed as Webflow in several directories, but its own asset paths (_ipx, Prismic) "
    "show a Next.js + Prismic build. Trust the live site.",
    "Beauty in STEM's entry had been mapped to the wrong awards URL during research; the dataset "
    "now separates Beauty in STEM (beautyinstem.com) from Nymphai (nymphaicosmetics.com).",
]:
    doc.add_paragraph(txt, style="List Bullet")

doc.add_heading("Image honesty", level=2)
para("Capturing live animated sites is not possible from this environment, so imagery is "
     "labelled by provenance: screenshot (live UI), design (awards capture), product or photo "
     "(brand photography, not the UI). Where a picture is a product shot rather than a UI "
     "capture, the caption says so.")

# ---------------------------------------------------------------- appendix table
doc.add_page_break()
doc.add_heading("Appendix — the full list at a glance", level=1)
para(f"All {len(SITES)}, in the order they appear above.", size=9, italic=True, color=STONE)

rows = [("", "Brand", "Region", "Platform", "Status")]
for i, s in enumerate(sorted(SITES, key=lambda x: (["top", "strong", "watch"].index(x["tier"]))), 1):
    rows.append((str(i), s["name"], s["region"] + (" ✦" if is_african(s) else ""),
                 s.get("platform", "—"), s["status"]))

table = doc.add_table(rows=len(rows), cols=5)
table.style = "Table Grid"
table.alignment = WD_TABLE_ALIGNMENT.CENTER
widths = [Inches(0.4), Inches(2.3), Inches(1.35), Inches(1.15), Inches(1.0)]
for r_i, row in enumerate(rows):
    for c_i, val in enumerate(row):
        cell = table.cell(r_i, c_i)
        cell.width = widths[c_i]
        p = cell.paragraphs[0]
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(2)
        run = p.add_run(val)
        run.font.size = Pt(8.5)
        if r_i == 0:
            run.bold = True
            shade(cell, "EFE7DB")
        elif is_african(SITES[r_i - 1]) if r_i - 1 < len(SITES) else False:
            pass

para("✦ = African or Nigerian brand.", size=8, italic=True, color=STONE)

# ---------------------------------------------------------------- sources
doc.add_heading("Sources", level=2)
para("Awwwards (sites, elements and collections), CSS Design Awards, CSS Winner, Siteinspire, "
     "Lapa Ninja, ecomm.design, Httpster, Narrow Labs, Nice People, Hervé Studio, Build in "
     "Amsterdam, Lotta Nieminen, Seachange — plus every brand's own live site. All links "
     "verified December 2026.")
para("The companion gallery — filters, full teardowns and a live six-effect motion lab — lives "
     "in the repository skincarewebsites-inspo as index.html.", size=9.5, italic=True, color=STONE)

doc.save(os.path.join(ROOT, "research.docx"))
print("wrote research.docx")
