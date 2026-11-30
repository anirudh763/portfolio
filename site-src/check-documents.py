"""Check published text, PDF metadata, and link targets for phone numbers."""
import json
from html import unescape
from pathlib import Path
import re
import sys

from pypdf import PdfReader

# US-style numbers, including compact numbers and +1 prefixes. Boundaries
# keep long hashes and PDF date strings out of the match.
PHONE = re.compile(
    r"(?<![\w.])(?:\+?1[ \t.\u00a0\u202f\-]*)?"
    r"(?:\([0-9]{3}\)|[0-9]{3})[ \t.\u00a0\u202f\u2011\u2013\-]*"
    r"[0-9]{3}[ \t.\u00a0\u202f\u2011\u2013\-]*[0-9]{4}(?!\w)"
)


def clean(text):
    return PHONE.search(text) is None


def check_pdf(filename):
    reader = PdfReader(filename)
    annotations = []
    for page in reader.pages:
        for reference in page.get("/Annots", []) or []:
            annotation = reference.get_object()
            action = annotation.get("/A")
            if action is not None:
                action = action.get_object()
                annotations.append(str(action.get("/URI", "")))
            annotations.extend(str(annotation.get(key, "")) for key in ("/Contents", "/T", "/Subj"))
    xml_stream = reader.trailer["/Root"].get("/Metadata")
    xml = xml_stream.get_object().get_data().decode("utf-8", errors="replace") if xml_stream else ""
    metadata = reader.metadata or {}
    return {
        "pages": len(reader.pages),
        "textClean": all(clean((page.extract_text() or "").replace("\n", " ")) for page in reader.pages),
        "metadataClean": all(clean(str(value)) for value in metadata.values()) and clean(xml),
        "linksClean": all(clean(text) and not text.casefold().startswith("tel:") for text in annotations),
    }


def main():
    page, resume, cv = (Path(name) for name in sys.argv[1:])
    html = unescape(page.read_text(encoding="utf-8"))
    print(json.dumps({
        "htmlClean": clean(html) and not re.search(r"""href\s*=\s*["']?tel:""", html, re.I),
        "resume": check_pdf(resume),
        "cv": check_pdf(cv),
    }))


if __name__ == "__main__":
    main()
