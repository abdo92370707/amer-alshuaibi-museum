#!/usr/bin/env python3
"""Validate this static museum with Python and Node.js.

This checks files and markup, not rendered layout or external source availability.
Run: python tools/check-site.py
"""

from __future__ import annotations

import argparse
from collections import Counter
from dataclasses import dataclass
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET


PUBLICATION = json.loads(Path(__file__).with_name("publication.json").read_text(encoding="utf-8"))
BASE_URL = PUBLICATION["url"]
BASE = urlsplit(BASE_URL)
REDIRECTS = {"research.html": "archive.html"}
NOINDEX = {"404.html", "search.html", "en-search.html", *REDIRECTS}


@dataclass
class Element:
    tag: str
    attrs: dict[str, str | None]
    line: int


class Page(HTMLParser):
    def __init__(self, filename: str, text: str):
        super().__init__(convert_charrefs=True)
        self.filename = filename
        self.elements = []
        self.tags = Counter()
        self.ids = Counter()
        self.nav_depth = 0
        self.nav_errors = []
        self.json_blocks = []
        self.json_buffer = None
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        self.elements.append(Element(tag, attrs, self.getpos()[0]))
        self.tags[tag] += 1
        if "id" in attrs:
            self.ids[attrs["id"]] += 1
        if tag == "nav":
            self.nav_depth += 1
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self.json_buffer = []

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if tag == "nav":
            if self.nav_depth == 0:
                self.nav_errors.append(f"unmatched </nav> at line {self.getpos()[0]}")
            else:
                self.nav_depth -= 1
        if tag == "script" and self.json_buffer is not None:
            self.json_blocks.append("".join(self.json_buffer))
            self.json_buffer = None

    def handle_data(self, text):
        if self.json_buffer is not None:
            self.json_buffer.append(text)

    def meta(self, name):
        return next((element.attrs.get("content", "") for element in self.elements if element.tag == "meta" and element.attrs.get("name") == name), "")

    @property
    def canonical(self):
        return [element.attrs.get("href") for element in self.elements if element.tag == "link" and "canonical" in (element.attrs.get("rel") or "").split()]


def canonical_for(name: str) -> str:
    return BASE_URL if name == "index.html" else BASE_URL + name.removesuffix(".html")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--rebuild-search", action="store_true", help="Refresh the generated local search index before checking it.")
    parser.add_argument("--json", action="store_true", help="Print a machine-readable result.")
    args = parser.parse_args()
    root = args.root.resolve()
    errors = []
    stats = Counter()
    unique_files = set()
    script_files = set()

    def fail(file, message):
        errors.append(f"{file}: {message}")

    pages = {}
    verification = []
    for file in sorted(root.glob("*.html")):
        source = file.read_text(encoding="utf-8")
        if re.fullmatch(r"google[a-f0-9]+\.html", file.name) and source.strip() == "google-site-verification: " + file.name:
            verification.append(file.name)
            continue
        pages[file.name] = Page(file.name, source)

    def local_target(reference, owner):
        """Return a local file and decoded fragment, or None for an external/data URL."""
        try:
            address = urlsplit(reference)
        except ValueError:
            fail(owner, f"invalid URL {reference!r}")
            return None
        if address.scheme and address.scheme not in {"http", "https"}:
            return None
        if address.netloc and address.netloc != BASE.netloc:
            return None
        raw_path = unquote(address.path)
        if address.netloc and not raw_path.startswith(BASE.path):
            return None
        if raw_path.startswith(BASE.path):
            path = root / raw_path[len(BASE.path):]
        elif raw_path.startswith("/"):
            fail(owner, f"root-relative URL is outside the publication base: {reference}")
            return None
        elif raw_path:
            path = (root / owner).parent / raw_path
        else:
            path = root / owner
        path = path.resolve()
        if not path.is_relative_to(root):
            fail(owner, f"reference escapes the project: {reference}")
            return None
        if path.is_dir() or raw_path.endswith("/"):
            path = path / "index.html"
        elif address.netloc == BASE.netloc and not path.suffix and path.parent == root:
            path = path.with_suffix(".html")
        return path, unquote(address.fragment)

    def check_reference(reference, owner, *, fragment=True):
        if not reference:
            return
        target = local_target(reference, owner)
        if target is None:
            return
        file, anchor = target
        stats["local_references"] += 1
        unique_files.add(str(file.relative_to(root)))
        if not file.is_file():
            fail(owner, f"missing local file: {reference}")
            return
        if fragment and anchor and file.suffix == ".html":
            stats["fragment_references"] += 1
            name = str(file.relative_to(root))
            if name not in pages or anchor not in pages[name].ids:
                fail(owner, f"missing fragment target: {reference}")

    for name, page in pages.items():
        for tag in ("h1", "main"):
            if page.tags[tag] != 1:
                fail(name, f"expected one <{tag}>, found {page.tags[tag]}")
        if page.tags["title"] != 1:
            fail(name, f"expected one <title>, found {page.tags['title']}")
        for identifier, count in page.ids.items():
            if not identifier or count > 1:
                fail(name, f"invalid/duplicate id {identifier!r} ({count} occurrences)")
        for message in page.nav_errors:
            fail(name, message)
        if page.nav_depth:
            fail(name, f"{page.nav_depth} unclosed <nav> element(s)")
        for index, data in enumerate(page.json_blocks, 1):
            try:
                json.loads(data)
                stats["json_ld_blocks"] += 1
            except ValueError as exception:
                fail(name, f"invalid JSON-LD block {index}: {exception}")
        expected_canonical = canonical_for(REDIRECTS.get(name, name))
        if name != "404.html":
            if page.meta("referrer") != "same-origin":
                fail(name, "unexpected cross-site referrer policy")
            if name not in REDIRECTS:
                for item in page.elements:
                    if item.attrs.get("property") == "og:url" and item.attrs.get("content") != expected_canonical:
                        fail(name, "sharing URL does not match the public address")
                if {item.attrs.get("hreflang") for item in page.elements
                    if item.tag == "link" and item.attrs.get("rel") == "alternate"
                    and item.attrs.get("href", "").startswith(BASE_URL)} != {"ar", "en"}:
                    fail(name, "both language links must use the public address")
        if name != "404.html" and page.canonical != [expected_canonical]:
            fail(name, f"expected canonical {expected_canonical}, got {page.canonical}")
        if name == "404.html" and page.canonical:
            fail(name, "404 must not canonicalize to an existing content page")
        has_noindex = "noindex" in re.split(r"[\s,]+", page.meta("robots").lower())
        if has_noindex != (name in NOINDEX):
            fail(name, "noindex is required for search, error and retired redirect pages")
        if not page.meta("description"):
            fail(name, "missing page description")
        html = next((element for element in page.elements if element.tag == "html"), None)
        if html is None or not html.attrs.get("lang"):
            fail(name, "missing document language")
        for element in page.elements:
            if element.tag == "img":
                stats["images"] += 1
                if "alt" not in element.attrs:
                    fail(name, f"image at line {element.line} lacks alt")
            for attribute in ("href", "src", "poster", "data-full-src"):
                check_reference(element.attrs.get(attribute), name)
            for candidate in (element.attrs.get("srcset") or "").split(","):
                if candidate.strip():
                    check_reference(candidate.strip().split()[0], name, fragment=False)
            for url in re.findall(r"url\(\s*['\"]?([^)'\"]+)['\"]?\s*\)", element.attrs.get("style") or ""):
                check_reference(url.strip(), name, fragment=False)
            if element.tag == "script" and element.attrs.get("src"):
                target = local_target(element.attrs["src"], name)
                if target is None:
                    fail(name, f"script must be local: {element.attrs['src']}")
                elif target[0].suffix != ".js":
                    fail(name, f"unexpected script extension: {element.attrs['src']}")
                else:
                    script_files.add(str(target[0].relative_to(root)))

    css_files = [file for file in root.rglob("*.css") if ".git" not in file.parts and "node_modules" not in file.parts]
    for file in css_files:
        for url in re.findall(r"url\(\s*['\"]?([^)'\"]+)['\"]?\s*\)", file.read_text(encoding="utf-8")):
            if not url.strip().startswith("#"):
                check_reference(url.strip(), str(file.relative_to(root)), fragment=False)
                stats["css_urls"] += 1

    indexable = {name for name in pages if name not in NOINDEX}
    expected_sitemap = {canonical_for(name) for name in indexable}
    try:
        tree = ET.parse(root / "sitemap.xml")
        locations = [node.text.strip() for node in tree.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc") if node.text]
        counts = Counter(locations)
        for url, count in counts.items():
            if count > 1:
                fail("sitemap.xml", f"duplicate URL: {url}")
        for url in sorted(expected_sitemap - set(locations)):
            fail("sitemap.xml", f"missing content page: {url}")
        for url in sorted(set(locations) - expected_sitemap):
            fail("sitemap.xml", f"unexpected/noindex URL: {url}")
        stats["sitemap_urls"] = len(locations)
    except (OSError, ET.ParseError) as exception:
        fail("sitemap.xml", str(exception))
    robots = root / "robots.txt"
    if not robots.exists() or "Sitemap: " + BASE_URL + "sitemap.xml" not in robots.read_text(encoding="utf-8"):
        fail("robots.txt", "missing expected sitemap declaration")

    # The runtime search reads both language versions of the curated entries.
    # The Node check also compares every page with its source templates.
    validation = subprocess.run(["node", "tools/build.mjs", "--check"], cwd=root, capture_output=True, text=True, encoding="utf-8")
    if validation.returncode:
        fail("exhibit", validation.stderr or validation.stdout)
    else:
        for entry in json.loads(validation.stdout):
            check_reference(entry, "search.html")
            stats["search_entries"] += 1
    import hashlib
    manifest = json.loads((root / "tools/original-assets.json").read_text(encoding="utf-8"))
    for name, digest in manifest.items():
        asset = root / name
        actual = asset.read_bytes() if asset.is_file() else b""
        if asset.suffix in (".txt", ".svg", ".css"):
            actual = actual.replace(b"\r\n", b"\n")
        if hashlib.sha256(actual).hexdigest() != digest:
            fail(name, "missing or changed original asset")
        stats["preserved"] += 1

    summary = {
        "status": "FAIL" if errors else "PASS",
        "html_pages": len(pages),
        "indexable_pages": len(indexable),
        "verification_files": len(verification),
        "local_files_referenced": len(unique_files),
        "local_script_files": len(script_files),
        "css_files": len(css_files),
        **dict(stats),
        "errors": errors,
        "scope": "Static local checks only; external URLs, rendered layout and media playback are not asserted.",
    }
    if args.json:
        print(json.dumps(summary, ensure_ascii=False, indent=2))
    else:
        print(f"{summary['status']}: {len(pages)} HTML pages; {len(indexable)} indexable pages; {len(verification)} verification file.")
        print(f"Checked {stats['local_references']} local references, {stats['fragment_references']} fragment links, {len(script_files)} local scripts, {len(css_files)} stylesheets, {stats['images']} image alt attributes, {stats['json_ld_blocks']} JSON-LD blocks.")
        print(f"Sitemap: {stats['sitemap_urls']} URLs. Search: {stats['search_entries']} links. Preserved: {stats['preserved']} assets.")
        for message in errors:
            print("ERROR: " + message)
        print(summary["scope"])
    raise SystemExit(1 if errors else 0)


if __name__ == "__main__":
    main()
