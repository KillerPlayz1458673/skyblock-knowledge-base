#!/usr/bin/env python3
"""Read-only deployed corpus validation. Uses only public local wiki endpoints."""
import argparse
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.parse import quote, urlencode, urlsplit, unquote
from urllib.request import urlopen

GROUPS = ("skills", "systems", "progression", "audits")


class GuideHTML(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = Counter()
        self.items = Counter()
        self.links = []
        self.h1 = 0
        self.bad = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids[a["id"]] += 1
        if tag == "h1":
            self.h1 += 1
        if tag == "a":
            href = a.get("href", "")
            self.links.append(href)
            if a.get("data-item-id"):
                item = a["data-item-id"]
                self.items[item] += 1
                if unquote(urlsplit(href).path) != "/items/" + item + "/":
                    self.bad.append(item)


def inspect_page(page, expected):
    html = page.get("html")
    if not isinstance(html, str) or not html.strip():
        raise ValueError("missing article HTML")
    parser = GuideHTML()
    parser.feed(html)
    parser.close()
    errors = []
    if any(page.get(k) != expected.get(k) for k in ("path", "source", "title", "category", "profile")):
        errors.append("catalog metadata mismatch")
    headings = page.get("headings") or []
    if parser.h1 != 1 or not headings or headings[0].get("level") != 1:
        errors.append("missing or duplicate H1")
    if any(parser.ids[h.get("id")] != 1 for h in headings):
        errors.append("missing or duplicate heading anchor")
    if parser.bad:
        errors.append("item ID/URL mismatch: " + ", ".join(parser.bad))
    return parser, errors


def validate(get, root, item_limit=12):
    health, catalog, links, refs = [get(p) for p in ("/api/health", "/api/catalog", "/api/link-audit", "/api/item-reference-audit")]
    error = []
    def check(condition, message):
        if not condition:
            error.append(message)
    guides = catalog.get("guides", [])
    by_path = {g["path"]: g for g in guides}
    expected = {p.relative_to(root).as_posix() for group in GROUPS for p in (root/group).rglob("*.md") if p.is_file() and not p.is_symlink()}
    actual = {g["source"] for g in guides}
    check(health.get("status") == "ok", "health is not ok")
    check(health.get("revision") == catalog.get("revision"), "catalog revision differs from health")
    check(bool(expected), "source corpus unavailable; run from the Git checkout")
    check(expected == actual, f"source/catalog mismatch: missing {sorted(expected-actual)}, extra {sorted(actual-expected)}")
    check(len(guides) == len(by_path) == len(actual), "duplicate catalog route/source")
    check(links.get("count") == 0, f"unresolved internal links: {links.get('count')}")
    audit_pages = {p["path"]:p for p in refs.get("pages", [])}
    check(refs.get("status") == "ready" and not refs.get("error"), "item reference index not ready")
    check(refs.get("pages_expected") == refs.get("pages_scanned") == len(guides) and set(audit_pages)==set(by_path), "item reference coverage mismatch")
    parsed = {}
    items = Counter()
    for path, g in by_path.items():
        try:
            page = get("/api/guide?"+urlencode({"path":path}))
            parser, issues = inspect_page(page, g)
            parsed[path] = parser
            error.extend(f"{path}: {issue}" for issue in issues)
            check(parser.items == Counter(audit_pages.get(path, {}).get("items", {})), f"{path}: rendered item links differ from reference index")
            items.update(parser.items)
        except Exception as exc:
            error.append(f"{path}: {type(exc).__name__}: {exc}")
    for path, parser in parsed.items():
        for href in parser.links:
            u = urlsplit(href)
            if u.scheme or u.netloc or not u.fragment:
                continue
            target = parsed.get(u.path or path)
            if target:
                check(unquote(u.fragment) in target.ids, f"{path}: broken anchor {href}")
    checked_items = 0
    for item, _ in items.most_common(item_limit):
        try:
            response = get("/api/game/items/"+quote(item,safe=""))
            check(response.get("item", {}).get("id") == item, f"item detail mismatch: {item}")
            checked_items += 1
        except Exception as exc:
            error.append(f"item {item}: {type(exc).__name__}: {exc}")
    check(bool(items), "no item links rendered")
    return {"status":"fail" if error else "pass", "revision":health.get("revision"), "expected_source_pages":len(expected),
            "guide_pages_checked":len(parsed), "unique_rendered_items":len(items), "item_mentions":sum(items.values()),
            "item_details_checked":checked_items, "unresolved_review_candidates":refs.get("unresolved_occurrences"),
            "errors":error, "scope":"Article HTML, headings, links, index consistency and sampled cached item details only; not visual/gameplay validation."}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="http://192.168.50.16")
    parser.add_argument("--item-limit", type=int, default=12, choices=range(1, 101), metavar="1-100")
    args = parser.parse_args()
    def get(path):
        with urlopen(args.base.rstrip("/")+path, timeout=30) as response:
            return json.load(response)
    try:
        result = validate(get, Path(__file__).resolve().parents[1], args.item_limit)
    except Exception as exc:
        result = {"status":"fail", "errors":[f"{type(exc).__name__}: {exc}"]}
    print(json.dumps(result,indent=2,ensure_ascii=False))
    return 0 if result["status"] == "pass" else 1


if __name__=="__main__":
    raise SystemExit(main())
