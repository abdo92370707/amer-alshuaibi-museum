#!/usr/bin/env python3
"""Build the museum's local search index from the published HTML, without dependencies.

Run from any directory: python tools/build-search-index.py
Use --check to verify that the committed index still matches the HTML.
"""

from __future__ import annotations

import argparse
from dataclasses import dataclass, field
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import quote


VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}
SKIP_TAGS = {"nav", "footer", "script", "style", "button", "form", "input", "select", "textarea", "option", "output", "audio", "video", "source", "track", "svg", "dialog", "noscript"}
SKIP_CLASSES = {
    "tools", "controls5", "stephead", "stepnav", "sound-dock", "frames", "actions", "related5",
    "breadcrumbs", "room-turn", "col-bio-tools", "guide-actions", "col-record-actions", "col-tree-actions",
    "col-copy-status", "col-branch-status", "ar-filter", "ar-count", "ar-empty", "sr-only", "skip-link", "diwan-tools",
}
EXCLUDED_FILES = {"404.html", "search.html", "research.html"}
PAGE_ORDER = ["biography.html", "atlas.html", "jurisprudence.html", "poetry.html", "diwan.html", "genealogy.html", "gallery.html", "archive.html", "paths.html", "pemba.html", "tour.html", "questions.html", "credits.html", "en.html", "index.html"]


@dataclass
class Node:
    tag: str
    attrs: dict[str, str | None] = field(default_factory=dict)
    parent: "Node | None" = None
    children: list["Node | str"] = field(default_factory=list)

    def walk(self):
        yield self
        for child in self.children:
            if isinstance(child, Node):
                yield from child.walk()


class Document(HTMLParser):
    def __init__(self, source: str):
        super().__init__(convert_charrefs=True)
        self.root = Node("document")
        self.stack = [self.root]
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        # Recover gracefully from the optional end tags commonly used in HTML.
        if tag == "li" and self.stack[-1].tag == "li":
            self.stack.pop()
        node = Node(tag, dict(attrs), self.stack[-1])
        self.stack[-1].children.append(node)
        if tag not in VOID:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, 0, -1):
            if self.stack[index].tag == tag:
                del self.stack[index:]
                return

    def handle_data(self, value):
        self.stack[-1].children.append(value)


def excluded(node: Node) -> bool:
    if node.tag in SKIP_TAGS or node.attrs.get("aria-hidden") == "true" or node.attrs.get("id") == "diwan-empty":
        return True
    if SKIP_CLASSES.intersection((node.attrs.get("class") or "").split()):
        return True
    # Standalone links are interface actions/source controls. Preserve links inside prose.
    if node.tag == "a":
        parent = node.parent
        while parent is not None:
            if parent.tag in {"p", "li", "dd", "blockquote", "h1", "h2", "h3", "h4", "figcaption"}:
                return False
            if parent.tag in {"main", "section", "article", "div"}:
                return True
            parent = parent.parent
    return False


def text_of(node: Node, *, heading=False) -> str:
    if not heading and excluded(node):
        return ""
    pieces = []
    for child in node.children:
        pieces.append(text_of(child, heading=heading) if isinstance(child, Node) else child)
    return re.sub(r"\s+", " ", " ".join(pieces)).strip()


def content_nodes(main: Node):
    """Yield only nodes inside actual content, excluding controls and navigation subtrees."""
    if excluded(main):
        return
    yield main
    for child in main.children:
        if isinstance(child, Node):
            yield from content_nodes(child)


def first_heading(node: Node) -> str:
    for child in content_nodes(node):
        if child.tag in {"h1", "h2", "h3", "h4"}:
            title = text_of(child, heading=True)
            if title:
                return title
    labelled_by = (node.attrs.get("aria-labelledby") or "").split()
    for child in content_nodes(node):
        if child.attrs.get("id") in labelled_by or child.tag == "summary":
            title = text_of(child)
            if title:
                return title
    return ""


def summarize(main: Node, fallback: str) -> str:
    paragraphs = []
    for node in content_nodes(main):
        if node.tag == "p" and not {"eyeline", "kicker", "eyebrow", "years", "note", "hint5"}.intersection((node.attrs.get("class") or "").split()):
            value = text_of(node)
            if len(value) >= 40:
                paragraphs.append(value)
    value = paragraphs[0] if paragraphs else fallback
    return value if len(value) <= 220 else value[:217].rsplit(" ", 1)[0] + "…"


def section_records(main: Node, filename: str, page_title: str, lang: str):
    used = set()
    for node in content_nodes(main):
        anchor = node.attrs.get("id")
        if not anchor or node is main or node.tag not in {"section", "article", "details", "h2", "h3", "p", "li"}:
            continue
        # Heading anchors inherit their semantic section; paragraph anchors are useful for the lineage.
        container = node
        if node.tag in {"h2", "h3"}:
            ancestor = node.parent
            while ancestor and ancestor is not main:
                if ancestor.tag in {"section", "article", "details"}:
                    container = ancestor
                    break
                ancestor = ancestor.parent
        title = text_of(node, heading=True) if node.tag in {"h2", "h3"} else first_heading(container)
        if node.tag == "li":
            title_node = next((child for child in content_nodes(node) if child.tag in {"span", "strong", "b"}), None)
            title = text_of(title_node) if title_node else text_of(node)
        if not title and node.tag == "p":
            title = page_title
        value = text_of(container)
        if not title or len(value) < (6 if node.tag == "li" else 30) or value in used:
            continue
        used.add(value)
        yield {"page": filename, "title": title, "text": value, "href": filename + "#" + quote(anchor, safe="-_.~"), "kind": "section", "lang": lang}


def build(root: Path):
    pages, entries = [], []
    files = sorted(root.glob("*.html"), key=lambda p: (PAGE_ORDER.index(p.name) if p.name in PAGE_ORDER else len(PAGE_ORDER), p.name))
    for path in files:
        if path.name in EXCLUDED_FILES or path.name.startswith("google"):
            continue
        document = Document(path.read_text(encoding="utf-8"))
        main = next((node for node in document.root.walk() if node.tag == "main"), None)
        if main is None:
            continue
        html = next((node for node in document.root.walk() if node.tag == "html"), None)
        lang = (html.attrs.get("lang") if html else None) or "ar"
        title = first_heading(main)
        value = text_of(main)
        if not title or not value:
            raise ValueError(f"Missing searchable heading or main content: {path.name}")
        pages.append({"id": path.name, "title": title, "href": path.name, "summary": summarize(main, value), "lang": lang})
        entries.append({"page": path.name, "title": title, "text": value, "href": path.name, "kind": "page", "lang": lang})
        entries.extend(section_records(main, path.name, title, lang))
    return {"version": 1, "pages": pages, "entries": entries}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--output", type=Path)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    root = args.root.resolve()
    output = args.output.resolve() if args.output else root / "assets/search-index.js"
    index = build(root)
    data = json.dumps(index, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    source = "// Generated from the museum HTML by tools/build-search-index.py. Do not edit manually.\nwindow.MUSEUM_SEARCH_INDEX = " + data + ";\n"
    if args.check:
        if not output.exists() or output.read_text(encoding="utf-8") != source:
            raise SystemExit("Search index is stale. Run python tools/build-search-index.py.")
    else:
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(source, encoding="utf-8")
    print(f"Search index {'verified' if args.check else 'built'}: {len(index['pages'])} pages, {len(index['entries'])} entries, {len(source.encode('utf-8')):,} bytes.")


if __name__ == "__main__":
    main()
