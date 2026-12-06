"""Build src/data/abroadUniversities.ts from the study-abroad university spreadsheets.

Usage (from the Website folder):
    python scripts/build-abroad-universities.py "<folder with the .xlsx files>"

One .xlsx per country; each file's name starts with the country (USA, UK,
Australia, Ireland). The spreadsheets are confidential. This script reads ONLY
column A (university / institution) and column B (study level); no other column
is ever read, so nothing else in them can reach the website. The .xlsx files
must never be committed.

What it does, row by row:
- cleans names (footnote markers like "[3]", stray spaces, "(USA)"-style tags);
- recognises routes into a university: direct entry, a pathway provider
  ("(INTO) University of Exeter", "Deakin College", "La Trobe Sydney (Navitas)"),
  online programmes, and programmes that start in India with a partner college;
- groups campuses ("University of Sunderland, London") and routes under the
  parent university, so each university appears once;
- sets aside anything that is not a university degree route (schools, high
  school or summer programmes) for a human decision (REVIEW_EXCLUDED below).

It also writes a review CSV next to the output (not committed) listing every
source row and the entry it went into, so the grouping can be checked.
"""

from __future__ import annotations

import csv
import json
import re
import sys
from collections import OrderedDict
from pathlib import Path

import openpyxl

# The file for each country is found by the start of its name ("UK" must be
# followed by a separator so it can never match another country's file).
FILE_PREFIX = {"usa": r"USA[\s_]", "uk": r"UK[\s_]", "australia": r"Australia[\s_]", "ireland": r"Ireland[\s_]"}


def country_file(root: Path, country: str) -> Path:
    matches = sorted(p for p in root.glob("*.xlsx") if re.match(FILE_PREFIX[country], p.name, re.I))
    if len(matches) != 1:
        sys.exit(f"Expected exactly one .xlsx starting with {FILE_PREFIX[country]!r} in {root}, found {len(matches)}")
    return matches[0]


COUNTRY_NAME = {"usa": "United States", "uk": "United Kingdom", "australia": "Australia", "ireland": "Ireland"}

PROVIDERS = {
    "INTO": "INTO", "KAPLAN": "Kaplan", "KAPLAN OPEN LEARNING": "Kaplan Open Learning", "ONCAMPUS": "OnCampus",
    "STUDY GROUP": "Study Group", "MALVERN INTERNATIONAL": "Malvern International",
    "OXFORD INTERNATIONAL EDUCATION GROUP": "Oxford International", "OXFORD INTERNATIONAL EDUCATION": "Oxford International",
    "QAHE": "QA Higher Education", "NAVITAS": "Navitas", "SHORELIGHT": "Shorelight", "HMS": "HMS",
}

# Pathway colleges whose names do not contain their university's name.
PATHWAY_PARENT = {
    # UK
    "hertfordshire international college": "University of Hertfordshire",
    "international college of portsmouth": "University of Portsmouth",
    "london brunel international college": "Brunel University of London",
    "the college, swansea university": "Swansea University",
    "international college dundee": "University of Dundee",
    "anglia ruskin university college": "Anglia Ruskin University",
    # Australia
    "university of wollongong college, australia": "University of Wollongong",
    "la trobe sydney (navitas)": "La Trobe University",
    "la trobe college": "La Trobe University",
    "western sydney university, sydney city (navitas)": "Western Sydney University",
    "western sydney university international college (navitas)": "Western Sydney University",
    "charles sturt university, melbourne (navitas)": "Charles Sturt University",
    "charles sturt university, sydney (navitas)": "Charles Sturt University",
    "university of tasmania – eca melbourne": "University of Tasmania",
    "university of canberra, sydney hills – eca": "University of Canberra",
    "university of canberra college": "University of Canberra",
    "victoria university, sydney – eca": "Victoria University",
    "victoria university, brisbane – eca": "Victoria University",
    "unsw college": "University of New South Wales",
    "uts college": "University of Technology Sydney",
    "deakin college": "Deakin University",
    "griffith college": "Griffith University",
    "uq college": "The University of Queensland",
    "curtin college": "Curtin University",
    "uwa college in partnership with into, perth": "University of Western Australia",
    "kaplan international college adelaide": "Adelaide University",
    "charles darwin university international college – up education": "Charles Darwin University",
    "up education – swinburne university of technology": "Swinburne University of Technology",
    "up education – university of tasmania": "University of Tasmania",
    "university of newcastle college of international education": "The University of Newcastle",
    "murdoch college, perth campus": "Murdoch University",
    "eynesbury college": "Adelaide University",
}

# The provider each named pathway college belongs to, when the name does not say.
PATHWAY_PROVIDER = {
    "la trobe sydney (navitas)": "Navitas", "western sydney university, sydney city (navitas)": "Navitas",
    "western sydney university international college (navitas)": "Navitas",
    "charles sturt university, melbourne (navitas)": "Navitas", "charles sturt university, sydney (navitas)": "Navitas",
    "university of tasmania – eca melbourne": "ECA", "university of canberra, sydney hills – eca": "ECA",
    "victoria university, sydney – eca": "ECA", "victoria university, brisbane – eca": "ECA",
    "uwa college in partnership with into, perth": "INTO", "kaplan international college adelaide": "Kaplan",
    "charles darwin university international college – up education": "UP Education",
    "up education – swinburne university of technology": "UP Education",
    "up education – university of tasmania": "UP Education",
}

# Rows kept out of the site until decided: not university degree routes, a
# university outside the sheet's country, or a row cut off in the source file.
EXCLUDE_PATTERN = re.compile(
    r"(?i)boarding school|preparatory school|high school students|summer programs|american university of greece|^\(oxford international education$"
)

# The same university spelt differently across rows (keys as produced by key()).
KEY_ALIAS = {
    "university of east of anglia": "university of east anglia",
    "uwe bristol": "university of the west of england bristol",
    "nottingham trent": "nottingham trent university",
    "liverpool hope": "liverpool hope university",
    "london metropolitan": "london metropolitan university",
    "goldsmiths university of london": "goldsmiths university of london",
}

US_STATE_SUFFIX = re.compile(r",\s*(Florida|Michigan|Wisconsin|Utah|Colorado)$")

INDIA_HINT = re.compile(r"(?i)\b(pune|chennai|gurugram|ahmedabad|india)\b")
CITY_SUFFIX = re.compile(
    r"(?i),\s*(london|birmingham|manchester|swansea|sunderland|hull|lancaster|newcastle|sydney|melbourne|brisbane|perth|adelaide|"
    r"gold coast|sunshine coast|edinburgh)$"
)


def clean(name: str) -> str:
    n = str(name).replace("\n", " ")
    n = re.sub(r"\s*\[\d+\]", "", n)  # footnote markers
    n = re.sub(r"\s+", " ", n).strip()
    n = n.replace("’", "'").replace("Le - Cordon Bleu", "Le Cordon Bleu")
    n = re.sub(r"\s*-\s*$", "", n)
    n = re.sub(r"\s*\(Only UG\)", "", n)
    n = n.replace("�", "–")  # a character the source file lost: "Embry�Riddle" -> "Embry–Riddle"
    return n


def key(name: str) -> str:
    k = name.lower()
    k = re.sub(r"\(previously known as [^)]*\)", "", k)
    k = re.sub(r",?\s*\((usa|uk)\)|,\s*(uk|ireland|usa)$|\(all campuses\)", "", k)
    k = re.sub(r"^the\s+", "", k)
    k = re.sub(r"\s+", " ", k.replace(",", " ")).strip(" ,")
    return KEY_ALIAS.get(k, k)


LEVEL_MAP = [
    (re.compile(r"(?i)all study levels"), "All study levels"),
    (re.compile(r"(?i)foundation|pathway programs? \(ug\)|ug pathway|pathway \(ug\)"), "Undergraduate pathway"),
    (re.compile(r"(?i)pathway programs? \(pg\)|pg pathway"), "Postgraduate pathway"),
    (re.compile(r"(?i)phd|doctor"), "PhD"),
    (re.compile(r"(?i)diploma|certificate|associate degree|twinning|preparation course"), "Diploma / certificate"),
    (re.compile(r"(?i)post\s?graduate|master|mba"), "Postgraduate"),
    (re.compile(r"(?i)under\s?graduate|bachelor"), "Undergraduate"),
]
LEVEL_ORDER = ["Undergraduate", "Postgraduate", "PhD", "Undergraduate pathway", "Postgraduate pathway", "Diploma / certificate", "All study levels"]


def levels_of(raw) -> list[str]:
    if raw is None:
        return []
    found = []
    for part in re.split(r"[\n;/,]+", str(raw)):
        part = part.strip()
        for pattern, label in LEVEL_MAP:
            if pattern.search(part):
                if label not in found:
                    found.append(label)
                break
    return [l for l in LEVEL_ORDER if l in found]


def parse_row(country: str, raw_name: str):
    """(parent, route, campus) for one source row, or None when excluded."""
    name = clean(raw_name)
    if EXCLUDE_PATTERN.search(name):
        return None, {"type": "excluded", "via": None}, None, name
    route = {"type": "direct", "via": None}
    m = re.match(r"^\(([^)]+)\)\s*(.+)$", name)
    if m and m.group(1).upper() in PROVIDERS:
        route = {"type": "online" if "OPEN LEARNING" in m.group(1).upper() else "pathway", "via": PROVIDERS[m.group(1).upper()]}
        name = m.group(2).strip()
    if re.search(r"(?i),\s*online$", name):
        route = {"type": "online", "via": None}
        name = re.sub(r"(?i),\s*online$", "", name).strip()
    m = re.match(r"^(Kings Cornerstone International College), Chennai, India and (.+?), United Kingdom$", name)
    if m:
        return m.group(2), {"type": "india", "via": m.group(1)}, None, name
    if re.search(r"(?i)\((online|online programs)\)", name):
        route = {"type": "online", "via": None}
        name = re.sub(r"(?i)\s*\((online|online programs)\)", "", name).strip()
    # Programmes that start with a partner college in India.
    india = re.match(r"^(.+?)\s*(?:\((?:USA)\))?\s+and\s+(.+\((?:Pune|Chennai)\)|.*International College \(KCIC\), Chennai|.*Gurugram, India)$", name)
    if india:
        foreign, partner = india.group(1), india.group(2)
        foreign = re.sub(r",\s*Chicago, Illinois, USA$|\s*\(Michigan\)$|\s*\(USA\)$", "", foreign.strip())
        return foreign, {"type": "india", "via": re.sub(r"\s*\((Pune|Chennai)\)$", "", partner).strip()}, None, name
    aus_india = re.match(r"^(.+?(?:Chennai|Ahmedabad, India|Gurugram))\s*&\s*(.+)$", name)
    if aus_india and INDIA_HINT.search(aus_india.group(1)):
        partner, foreign = aus_india.group(1), aus_india.group(2)
        foreign = re.sub(r",\s*(Sydney|Melbourne|Queensland), Australia$|,\s*(Sydney|Melbourne|Queensland)$", "", foreign).strip()
        foreign = {"UTS": "University of Technology Sydney", "RMIT": "RMIT University", "Griffith University": "Griffith University"}.get(foreign, foreign)
        return foreign, {"type": "india", "via": re.sub(r",\s*(Chennai|Ahmedabad, India|Gurugram)$", "", partner).strip()}, None, name
    k = name.lower()
    if k in PATHWAY_PARENT:
        if route["type"] == "direct":
            route = {"type": "pathway", "via": PATHWAY_PROVIDER.get(k, name)}
        return PATHWAY_PARENT[k], route, None, name
    for pattern in (
        r"^(Arizona State University)-\s*(Arizona|California)$",
        r"^(Jefferson University), St, (Philadelphia, Pennsylvania)$",
        r"^(The University of Oklahoma), (Norman, Oklahoma)$",
    ):
        m = re.match(pattern, name)
        if m:
            return m.group(1), route, m.group(2), name
    if route["type"] == "pathway":
        parent = re.sub(r"(?i)\s*-?\s*(international study centre|international college|study centre)$", "", name).strip()
        if parent.lower() in ("international college london", "london world education centre", "manchester"):
            return None, {"type": "provider", "via": route["via"]}, None, name
        return parent, route, None, name
    if name.lower() == "on campus ireland":
        return None, {"type": "provider", "via": "OnCampus"}, None, name
    # Campuses: "X, London", "X - (San Antonio, Texas)", "X : Sligo", "X (Nottingham and London Campus)".
    campus = None
    m = re.match(r"^(.+?)\s*:\s*(.+)$", name)
    if m and not name.lower().startswith("tus"):
        return m.group(1).strip(), route, m.group(2).strip(), name
    m = re.match(r"^(Arizona State University)-\s*(Arizona|California)$", name)
    if m:
        return m.group(1), route, m.group(2), name
    m = re.match(r"^(Jefferson University), St, (Philadelphia, Pennsylvania)$", name)
    if m:
        return m.group(1), route, m.group(2), name
    m = re.match(r"^(The University of Oklahoma), (Norman, Oklahoma)$", name)
    if m:
        return m.group(1), route, m.group(2), name
    m = re.match(r"^(Academy of Interactive Technology) \((Sydney)/(Melbourne)\)$", name)
    if m:
        return m.group(1), route, "Sydney and Melbourne", name
    m = US_STATE_SUFFIX.search(name)
    if m and country == "usa":
        return name[: m.start()].strip(), route, None, name
    m = re.match(r"^(TUS: Midlands Midwest)\s*\((.+)\)$", name)
    if m:
        return m.group(1), route, m.group(2), name
    m = re.match(r"^(.+?)\s*-\s*\((.+)\)$", name)
    if m:
        return m.group(1).strip(), route, m.group(2).strip(), name
    m = re.match(r"^(.+?)\s*\(([^)]*campus[^)]*)\)$", name, re.I)
    if m:
        return m.group(1).strip(), route, m.group(2).strip(), name
    m = re.match(r"^(.+?)-\s*(Birmingham & London Campus)$", name)
    if m:
        return m.group(1).strip(), route, m.group(2), name
    m = re.match(r"^(.+?),\s*(Manchester Campus|Lancaster|Perth campus)$", name)
    if m:
        return m.group(1).strip(), route, m.group(2), name
    m = CITY_SUFFIX.search(name)
    if m:
        return name[: m.start()].strip(), route, m.group(1), name
    return name, route, campus, name


def display_name(name: str) -> str:
    n = re.sub(r"\s*\((USA|UK)\)$", "", name).strip()
    n = re.sub(r",\s*(UK|Ireland)(?=$|\s*\()", "", n)
    n = re.sub(r"\s+–\s+ECA$", "", n)
    n = n.replace("(Previously known as University of Central Lancashire)", "(formerly University of Central Lancashire)")
    n = re.sub(r"(\w)–\s+(\w)", lambda m: f"{m.group(1)} – {m.group(2)}", n)
    # "University of Wisconsin- Stout" / "Purdue University - Northwest" -> en dash with spaces
    n = re.sub(r"(\w)\s*-\s+(\w)|(\w)\s+-\s*(\w)", lambda m: f"{m.group(1) or m.group(3)} – {m.group(2) or m.group(4)}", n)
    return n


def slugify(s: str) -> str:
    s = s.lower().replace("&", "and")
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")


def main(folder: str) -> None:
    root = Path(folder)
    out_ts = Path(__file__).resolve().parent.parent / "src" / "data" / "abroadUniversities.ts"
    review_csv = Path(__file__).resolve().parent / "abroad-universities-review.csv"
    universities: "OrderedDict[tuple[str, str], dict]" = OrderedDict()
    providers: "OrderedDict[tuple[str, str], dict]" = OrderedDict()
    review = []
    excluded = []
    for country in FILE_PREFIX:
        ws = openpyxl.load_workbook(country_file(root, country), read_only=True, data_only=True).worksheets[0]
        for i, row in enumerate(ws.iter_rows(min_row=2, max_col=2, values_only=True), start=2):
            raw_name, raw_level = row[0], row[1]
            if not raw_name or not str(raw_name).strip():
                continue
            parent, route, campus, cleaned = parse_row(country, raw_name)
            levels = levels_of(raw_level)
            if route["type"] == "excluded":
                excluded.append((COUNTRY_NAME[country], cleaned))
                review.append([country, i, clean(raw_name), "EXCLUDED (not a university degree route)", "", ""])
                continue
            if route["type"] == "provider":
                pk = (country, key(cleaned))
                pname = "OnCampus Ireland" if cleaned.lower() == "on campus ireland" else (
                    f"{route['via']} {cleaned}" if not cleaned.lower().startswith(route["via"].lower()) else cleaned)
                p = providers.setdefault(pk, {"name": pname,
                                              "country": country, "provider": route["via"], "levels": []})
                p["levels"] = [l for l in LEVEL_ORDER if l in set(p["levels"]) | set(levels)]
                review.append([country, i, clean(raw_name), p["name"], "pathway provider", ""])
                continue
            uk_ = (country, key(parent))
            u = universities.get(uk_)
            if u is None:
                u = {"name": display_name(parent), "country": country, "campuses": [], "levels": [], "routes": []}
                universities[uk_] = u
            if campus and campus not in u["campuses"]:
                u["campuses"].append(campus)
            u["levels"] = [l for l in LEVEL_ORDER if l in set(u["levels"]) | set(levels)]
            r = next((x for x in u["routes"] if x["type"] == route["type"] and x["via"] == route["via"]), None)
            if r is None:
                r = {"type": route["type"], "via": route["via"], "levels": []}
                u["routes"].append(r)
            r["levels"] = [l for l in LEVEL_ORDER if l in set(r["levels"]) | set(levels)]
            review.append([country, i, clean(raw_name), u["name"], route["type"] + (f" via {route['via']}" if route["via"] else ""), campus or ""])

    # Prefer the plainest name seen for each university; give each a unique slug per country.
    data = []
    seen = set()
    for (country, _), u in universities.items():
        slug = slugify(u["name"])
        while (country, slug) in seen:
            slug += "-2"
        seen.add((country, slug))
        u["routes"].sort(key=lambda r: ["direct", "pathway", "online", "india"].index(r["type"]))
        data.append({"slug": slug, **u})
    data.sort(key=lambda u: (u["country"], re.sub(r"^the ", "", u["name"].lower())))
    provider_list = sorted(providers.values(), key=lambda p: (p["country"], p["name"].lower()))

    header = (
        "/**\n"
        " * Generated by scripts/build-abroad-universities.py from the study-abroad university\n"
        " * spreadsheets (university name and study level only; no other column is read).\n"
        " * Do not edit by hand; re-run the script when the sheets change.\n"
        " */\n\n"
        "export type AbroadCountryId = \"usa\" | \"uk\" | \"australia\" | \"ireland\";\n"
        "export type AbroadLevel =\n  | " + "\n  | ".join(json.dumps(l) for l in LEVEL_ORDER) + ";\n"
        "export interface AbroadRoute {\n"
        "  /** direct: apply to the university; pathway: a foundation/pathway college first;\n"
        "   *  online: online programmes; india: the programme starts with a partner college in India. */\n"
        "  type: \"direct\" | \"pathway\" | \"online\" | \"india\";\n"
        "  /** The pathway provider or Indian partner college, when there is one. */\n"
        "  via: string | null;\n"
        "  levels: AbroadLevel[];\n"
        "}\n"
        "export interface AbroadUniversity {\n  slug: string;\n  name: string;\n  country: AbroadCountryId;\n"
        "  campuses: string[];\n  levels: AbroadLevel[];\n  routes: AbroadRoute[];\n}\n"
        "export interface AbroadPathwayCentre {\n  name: string;\n  country: AbroadCountryId;\n  provider: string;\n  levels: AbroadLevel[];\n}\n\n"
    )
    body = (
        f"export const ABROAD_UNIVERSITIES: AbroadUniversity[] = {json.dumps(data, indent=2, ensure_ascii=False)};\n\n"
        f"/** Pathway centres that prepare students for several universities. */\n"
        f"export const ABROAD_PATHWAY_CENTRES: AbroadPathwayCentre[] = {json.dumps(provider_list, indent=2, ensure_ascii=False)};\n"
    )
    out_ts.write_text(header + body, encoding="utf-8")
    counts = {c: sum(1 for u in data if u["country"] == c) for c in FILE_PREFIX}
    (out_ts.parent / "abroadUniversityCounts.ts").write_text(
        "/** Generated by scripts/build-abroad-universities.py: universities per country, for pages that\n"
        " * link to the university lists without loading them. Do not edit by hand. */\n"
        f"export const ABROAD_UNIVERSITY_COUNTS = {json.dumps(counts)} as const;\n"
        f"export const ABROAD_UNIVERSITY_TOTAL = {len(data)};\n",
        encoding="utf-8",
    )
    with review_csv.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["country", "sheet row", "name in sheet", "shown as", "route", "campus"])
        w.writerows(review)
    print(f"{len(data)} universities, {len(provider_list)} pathway centres, {len(excluded)} rows set aside")
    for c in FILE_PREFIX:
        print(f"  {COUNTRY_NAME[c]}: {sum(1 for u in data if u['country'] == c)} universities")
    print("Set aside:", "; ".join(f"{n} ({c})" for c, n in excluded))
    print(f"Wrote {out_ts} and {review_csv}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "..")
