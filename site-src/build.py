#!/usr/bin/env python3
"""Build dist/index.html from the template and audit, with fonts embedded."""
import argparse
import base64
import json
import re
import shutil
from html import escape
from pathlib import Path
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
DIST = HERE / "dist"
PDFS = ("Anirudh_Yadav_Boosa_Resume.pdf", "Anirudh_Yadav_Boosa_CV.pdf")
PHOTOS = ("photo-wide.webp", "photo-wide-mobile.webp")
ACTIVITIES = {
    "STARS": ("stars.jpg", "STARS AI Scholars program"),
    "UR2PHD": ("ur2phd.jpg", "CRA UR2PhD summer research program"),
    "ACCESSCOMPUTING": ("accesscomputing.jpg", "AccessComputing community activity"),
    "BUFFALO": ("buffalo.jpg", "Student Leader and Peer Mentor activity at the University at Buffalo"),
    "CAPSTONE": ("capstone.jpg", "Network IoT Detection senior capstone project"),
}
ACTIVITY_SLOT = re.compile(r"<!--\{\{ACTIVITY_([A-Z0-9]+)_OPEN\}\}-->(.*?)<!--\{\{ACTIVITY_\1_CLOSE\}\}-->", re.S)
FORM_SLOT = re.compile(r"<!--\{\{FORM_OPEN\}\}-->(.*?)<!--\{\{FORM_CLOSE\}\}-->", re.S)
PREVIEW_ENDPOINT = "https://portfolio-form.invalid/submit"
CHECK = ('<svg aria-hidden="true" focusable="false" viewBox="0 0 20 20">'
         '<path d="M3.5 10.5l4.2 4.2L16.5 5" fill="none" stroke="currentColor" '
         'stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def font_data(family, filename):
    font = HERE / "node_modules" / "@fontsource" / family / "files" / filename
    return base64.b64encode(font.read_bytes()).decode("ascii")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site_url", nargs="?", default="")
    parser.add_argument("--publish", action="store_true", help="also write the built index.html at the repository root")
    parser.add_argument("--form-preview", action="store_true", help="generate an unpublished contact-form fixture using a reserved test address")
    args = parser.parse_args()
    if args.form_preview and args.publish:
        parser.error("--form-preview cannot be published")

    template = (HERE / "index.template.html").read_text(encoding="utf-8")
    if not args.site_url:
        template = re.sub(r'^<(?:link rel="canonical"|meta property="og:url")[^\n]*\n', "", template, flags=re.M)

    content = dict(re.findall(r"^- ([^:\n]+):[ \t]*(.*)$", (HERE / "content.md").read_text(encoding="utf-8"), re.M))
    endpoint = PREVIEW_ENDPOINT if args.form_preview else content.get("FORM_ENDPOINT", "").strip()
    if endpoint:
        destination = urlsplit(endpoint)
        if destination.scheme != "https" or not destination.hostname or destination.username or destination.password or destination.fragment:
            parser.error("FORM_ENDPOINT must be an HTTPS URL without credentials or a fragment")
    template = FORM_SLOT.sub(lambda match: match[1] if endpoint else "", template)

    content_fields = {
        "HERO_GREETING": "Hero greeting",
        "HERO_SENTENCE": "Hero sentence",
        "HERO_SUBLINE": "Hero sub-line",
        "GITHUB_HREF": "GitHub",
        "LINKEDIN_HREF": "LinkedIn",
        "EMAIL": "Email",
        "HASHWING_LIVE": "HashWing live URL",
        "CUEREPORT_LIVE": "CueReport live URL",
        "LEASEQ_LIVE": "LeaseQ live URL",
        "MAVFRAME_LIVE": "Mavframe live URL",
        "WAREHOUSE_LIVE": "Issue Warehouse live URL",
    }
    audit_path = HERE / "audit.json"
    audit = json.loads(audit_path.read_text(encoding="utf-8")) if audit_path.exists() else {
        "items": ["Not measured yet."], "how": "", "summary": "Not measured yet.",
    }
    activity_paths = []

    def activity_art(match):
        name, fallback = match.groups()
        filename, label = ACTIVITIES[name]
        photo = HERE / "activities" / filename
        if not photo.is_file():
            return fallback
        activity_paths.append(photo)
        alt = escape(content.get(f"{name} photo alt", f"Photo from the {label}"))
        return f'<img src="site-src/activities/{filename}" width="400" height="400" alt="{alt}">'

    template = ACTIVITY_SLOT.sub(activity_art, template)
    tokens = {
        **{token: escape(content[field]) for token, field in content_fields.items()},
        "SITE_URL": escape(args.site_url),
        "FORM_ENDPOINT": escape(endpoint),
        "LUCIDE_LICENSE": (HERE / "LUCIDE-LICENSE.txt").read_text(encoding="utf-8"),
        "FONT_400": font_data("atkinson-hyperlegible", "atkinson-hyperlegible-latin-400-normal.woff2"),
        "FONT_700": font_data("atkinson-hyperlegible", "atkinson-hyperlegible-latin-700-normal.woff2"),
        "FONT_LICENSES": "\n\n".join(
            (HERE / "node_modules" / "@fontsource" / family / "LICENSE").read_text(encoding="utf-8")
            for family in ("atkinson-hyperlegible", "ibm-plex-mono")
        ),
        "FONT_HEADING": font_data("ibm-plex-mono", "ibm-plex-mono-latin-600-normal.woff2"),
        "FONT_HEADING_MEDIUM": font_data("ibm-plex-mono", "ibm-plex-mono-latin-500-normal.woff2"),
        "RESUME_HREF": PDFS[0],
        "CV_HREF": PDFS[1],
        "PHOTO_WIDE": f"site-src/{PHOTOS[0]}",
        "PHOTO_WIDE_MOBILE": f"site-src/{PHOTOS[1]}",
        "AUDIT_ITEMS": "\n".join(f"        <li>{CHECK}<span>{escape(item)}</span></li>" for item in audit["items"]),
        "AUDIT_HOW": escape(audit["how"]),
        "AUDIT_SUMMARY": escape(audit["summary"]),
    }
    template = template.replace("<!--{{AUDIT_ITEMS}}-->", "{{AUDIT_ITEMS}}")
    template = template.replace("TEMPLATE_EMAIL@example.invalid", "{{EMAIL}}")
    template = re.sub(r"https://template\.invalid/([A-Z_]+)", r"{{\1}}", template)
    html = re.sub(r"\{\{([A-Z_0-9]+)\}\}", lambda match: tokens[match[1]], template)

    (DIST / "site-src").mkdir(parents=True, exist_ok=True)
    for name in PHOTOS:
        shutil.copyfile(HERE / name, DIST / "site-src" / name)
    if activity_paths:
        (DIST / "site-src" / "activities").mkdir(exist_ok=True)
        for photo in activity_paths:
            shutil.copyfile(photo, DIST / "site-src" / "activities" / photo.name)
    for name in PDFS:
        shutil.copyfile(ROOT / name, DIST / name)
    (DIST / ".nojekyll").touch()
    filename = "form-preview.html" if args.form_preview else "index.html"
    (DIST / filename).write_text(html, encoding="utf-8")
    if args.publish:
        shutil.copyfile(DIST / "index.html", ROOT / "index.html")
    print(f"Built {len(html.encode('utf-8')):,} bytes of HTML.")


if __name__ == "__main__":
    main()
