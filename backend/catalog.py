"""Read-only content catalog and safe Markdown renderer for the local wiki."""
from __future__ import annotations

from collections import Counter
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, unquote
import posixpath
import re
import unicodedata
import yaml
from markdown_it import MarkdownIt

GROUPS = ("progression", "skills", "systems", "audits")
SKILLS = ("mining", "farming", "fishing", "foraging", "hunting", "combat", "enchanting", "alchemy")
SITE_BASE = re.compile(r"\{\{\s*site\.baseurl\s*\}\}")
SITE_LINK = re.compile(r"\{%\s*link\s+([^%]+?)\s*%\}")
FRONT = re.compile(r"\A---\s*\r?\n(.*?)\r?\n---\s*(?:\r?\n|\Z)", re.S)
MD = MarkdownIt("commonmark", {"html": False, "linkify": False, "typographer": False}).enable(["table", "strikethrough"])


def normpath(value: str) -> str:
    return posixpath.normpath("/" + unquote(value).lstrip("/"))


def route(value: str) -> str:
    result = normpath(value)
    if result.endswith("/index.md"):
        result = result[:-9]
    elif result.endswith(".md"):
        result = result[:-3]
    return result.rstrip("/") + "/"


def slugify(text: str) -> str:
    s = unicodedata.normalize("NFKC", text).lower()
    s = re.sub(r"[^\w\s-]", "", s, flags=re.UNICODE)
    return re.sub(r"\s", "-", s.strip()) or "section"


def display_name(value: str) -> str:
    return value.replace("-", " ").replace("_", " ").title()


def plain_inline(token):
    return "".join(c.content for c in token.children or [] if c.type in {"text", "code_inline", "image"}) or token.content


@dataclass
class Guide:
    source: str
    path: str
    title: str
    category: str
    section: str
    profile: str
    body: str
    text: str
    html: str = ""
    headings: list | None = None

    def summary(self):
        return {"source": self.source, "path": self.path, "title": self.title, "category": self.category,
                "section": self.section, "profile": self.profile}


class Catalog:
    def __init__(self, root: Path):
        self.root = root
        self.by_path: dict[str, Guide] = {}
        self.by_source: dict[str, Guide] = {}
        self.virtual = {"/", "/skills/", "/systems/", "/progression/", "/audits/", "/search/"}
        self.unresolved: list[dict] = []
        for group in GROUPS:
            for f in sorted((root / group).rglob("*.md")):
                if not f.is_file() or f.is_symlink() or not f.resolve().is_relative_to(root.resolve()):
                    continue
                self._add(f)
        if not self.by_path:
            raise RuntimeError("No guides found. Run install.sh to import the content snapshot.")
        for g in self.by_path.values():
            for source in (g.path, "/" + g.source):
                p = posixpath.dirname(source.rstrip("/"))
                while p not in {"/", "", "."}:
                    self.virtual.add(route(p))
                    p = posixpath.dirname(p)
        for skill in SKILLS:
            self.virtual.add(f"/skills/{skill}/")
        for g in self.by_path.values():
            self._render(g)
        self.ordered = sorted(self.by_path.values(), key=lambda g: (GROUPS.index(g.category), g.section, g.profile == "Ironman", g.title.casefold()))

    def _add(self, f: Path):
        source = f.relative_to(self.root).as_posix()
        raw = f.read_text(encoding="utf-8-sig")
        match = FRONT.match(raw)
        meta = {}
        body = raw
        if match:
            try:
                loaded = yaml.safe_load(match.group(1)) or {}
                meta = loaded if isinstance(loaded, dict) else {}
            except yaml.YAMLError:
                # Keep body accessible if source metadata is malformed.
                pass
            body = raw[match.end():]
        body = SITE_LINK.sub(lambda m: "/" + m.group(1).strip().lstrip("/"), SITE_BASE.sub("", body))
        heading = re.search(r"^#\s+(.+)$", body, re.M)
        title = str(meta.get("title") or (heading.group(1).strip() if heading else display_name(f.stem)))
        path = route(str(meta.get("permalink") or source))
        if not path.startswith("/" + source.split("/")[0] + "/"):
            path = route(source)
        if path in self.by_path:
            raise RuntimeError(f"Duplicate guide permalink: {path} ({source}, {self.by_path[path].source})")
        parts = source.split("/")
        section = parts[1] if parts[0] in ("skills", "systems") and len(parts) > 2 else parts[0]
        low = source.lower()
        profile = "Ironman" if "ironman" in low else "Standard" if ("standard" in low or "/normal/" in low or (parts[0] == "skills" and len(parts) == 3 and parts[-1] == parts[1] + ".md")) else "Shared"
        if "/slayers/" in low and profile == "Shared":
            profile = "Standard"
        text = re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]\((?:[^()]|\([^()]*\))*\)", lambda m: m.group(0).split("](")[0][1:], body)).strip()
        guide = Guide(source, path, title, parts[0], section, profile, body, text)
        self.by_path[path] = guide
        self.by_source["/" + source] = guide

    def resolve(self, href: str, g: Guide) -> str:
        if not href or href.startswith("#"):
            return href
        try:
            parsed = urlsplit(href)
        except ValueError:
            return href
        if parsed.scheme or parsed.netloc:
            return href
        p = parsed.path
        if p.startswith(("/items/", "/world/", "/game-data/collections/")):
            return href
        if not p:
            return href
        source_dir = posixpath.dirname("/" + g.source)
        source_candidate = normpath(posixpath.join(source_dir, p))
        route_candidate = normpath(posixpath.join(g.path, p))
        options = [source_candidate, route_candidate] if p.lower().endswith(".md") else [route_candidate, source_candidate]
        if p.startswith("/"):
            options = [normpath(p)]
        for opt in options:
            if opt in self.by_source:
                return urlunsplit(("", "", self.by_source[opt].path, parsed.query, parsed.fragment))
            canonical = route(opt)
            if canonical in self.by_path:
                return urlunsplit(("", "", canonical, parsed.query, parsed.fragment))
        for opt in options:
            canonical = route(opt)
            if canonical in self.virtual:
                return urlunsplit(("", "", canonical, parsed.query, parsed.fragment))
        self.unresolved.append({"source": g.source, "link": href})
        # Preserve original destination for manual repair; don't fabricate a match.
        return urlunsplit(("", "", options[0], parsed.query, parsed.fragment))

    def _render(self, g: Guide):
        tokens = MD.parse(g.body)
        headings = []
        counts = Counter()
        for i, token in enumerate(tokens):
            if token.type == "heading_open" and i + 1 < len(tokens):
                label = plain_inline(tokens[i + 1]).strip()
                base = slugify(label)
                count = counts[base]
                counts[base] += 1
                anchor = base if not count else f"{base}-{count}"
                token.attrSet("id", anchor)
                headings.append({"id": anchor, "title": label, "level": int(token.tag[1:])})
            if token.type == "inline":
                for child in token.children or []:
                    if child.type == "link_open":
                        original = child.attrGet("href") or ""
                        href = self.resolve(original, g)
                        child.attrSet("href", href)
                        if href.startswith(("https://", "http://", "//")):
                            child.attrSet("rel", "noopener noreferrer")
                    # Preserve safe image URLs, but don't load third-party images automatically.
                    if child.type == "image":
                        child.type = "text"
                        child.content = child.content or "[Image]"
                        child.children = None
        g.html = MD.renderer.render(tokens, MD.options, {})
        g.headings = headings

    def get(self, path: str):
        raw = normpath(path)
        return self.by_source.get(raw) or self.by_path.get(route(raw))

    def metadata(self):
        guides = [g.summary() for g in self.ordered]
        return {"guides": guides, "guide_count": sum(g["category"] != "audits" for g in guides),
                "audit_count": sum(g["category"] == "audits" for g in guides), "unresolved_links": len(self.unresolved),
                "skills": list(SKILLS)}

    def search(self, query: str, limit=60):
        terms = re.findall(r"[\w-]+", query.casefold(), re.UNICODE)[:12]
        if not terms:
            return []
        out = []
        for g in self.ordered:
            title = g.title.casefold()
            text = g.text.casefold()
            path = g.source.casefold()
            if not all(t in title or t in text or t in path for t in terms):
                continue
            score = sum(20 * (t in title) + 8 * (t in path) + min(text.count(t), 8) for t in terms)
            if query.casefold().strip() in title:
                score += 30
            starts = [text.find(t) for t in terms if t in text]
            start = max(0, min(starts) - 65) if starts else 0
            snippet = ("…" if start else "") + g.text[start:start + 240] + ("…" if start + 240 < len(g.text) else "")
            out.append((score, g.title, {**g.summary(), "snippet": snippet}))
        out.sort(key=lambda x: (-x[0], x[1].casefold()))
        return [x[2] for x in out[:limit]]
