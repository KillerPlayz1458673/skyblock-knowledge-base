"""Conservative, snapshot-driven item references for every guide."""
from collections import defaultdict, Counter
from html.parser import HTMLParser
from html import escape
from urllib.parse import quote, unquote
import re
import threading
import time

# Ordinary gameplay words must not become links in running text.
GENERIC = set("""a an the all any one two three four five six seven eight nine ten
air water lava fire ice snow dirt stone grass sand gravel bedrock wood log leaves
gold iron diamond emerald coal copper redstone quartz obsidian clay glass paper
book stick string bone leather feather wheat carrot potato melon pumpkin cactus
sugar mushroom fish salmon cod apple bread egg milk bucket chest door ladder
torch arrow bow sword axe pickaxe shovel hoe helmet chestplate leggings boots
armor equipment accessory pet talisman ring artifact relic potion experience
power speed strength damage health defense intelligence wisdom fortune luck
mining farming fishing combat hunting foraging enchanting alchemy
garden hub end dungeon slayer spider wolf zombie dragon ghost rabbit sheep
cow pig chicken bat monkey lion tiger elephant dolphin whale rock
normal rare epic legendary common uncommon special divine mythic
starter standard ironman basic advanced upgrade reward collection
coin coins level skill tier key shard powder essence token ticket
bait hook rod net trap rune scroll dust crystal fragment star
soul spirit shadow frost light dark giant giant's ancient wise strong
young old unstable superior perfect hardened heavy adaptive protector
mana flux overflux master beginner expert novice veteran
""".split())
# These are actual display-name aliases, resolved only if the target ID exists.
ALIASES = {
    "AOTE": "ASPECT_OF_THE_END",
    "AOTV": "ASPECT_OF_THE_VOID",
    "AOTD": "ASPECT_OF_THE_DRAGON",
    "Hyperion": "HYPERION",
    "Juju": "JUJU_SHORTBOW",
    "Terminator": "TERMINATOR",
    "BoL": "BOUQUET_OF_LIES",
    "FoT": "FLOWER_OF_TRUTH",
    "Livid Dagger": "LIVID_DAGGER",
    "SC3000": "SUPER_COMPACTOR_3000",
}
# Exact reviewed identity groups from the live item snapshot. Never choose
# between unreviewed names, especially different upgrades or world entities.
# Ordinary crop labels refer to functional resources, not decorative blocks.
PREFERRED_VARIANTS = {
    "god potion": ("GOD_POTION_2", "GOD_POTION"),
    "melon": ("MELON_BLOCK", "BUILDER_MELON"),
    "cactus": ("CACTUS", "BUILDER_CACTUS"),
    "brown mushroom": ("BROWN_MUSHROOM", "BUILDER_BROWN_MUSHROOM"),
}
# Set names are not individual items. Show a clearly labelled representative
# chestplate icon only when the real item ID exists in the official catalog.
SET_ARTWORK = {
    "Glacite Armor": "GLACITE_CHESTPLATE",
    "Shadow Assassin Armor": "SHADOW_ASSASSIN_CHESTPLATE",
    "Necron's Armor": "POWER_WITHER_CHESTPLATE",
    "Storm's Armor": "WISE_WITHER_CHESTPLATE",
    "Goldor's Armor": "TANK_WITHER_CHESTPLATE",
    "Maxor's Armor": "SPEED_WITHER_CHESTPLATE",
    "Mastiff Armor": "MASTIFF_CHESTPLATE",
    "Sorrow Armor": "SORROW_CHESTPLATE",
    "Mineral Armor": "MINERAL_CHESTPLATE",
    "Fermento Armor": "FERMENTO_CHESTPLATE",
    "Cropie Armor": "CROPIE_CHESTPLATE",
    "Squash Armor": "SQUASH_CHESTPLATE",
    "Armor of Divan": "DIVAN_CHESTPLATE",
    "Divan's Armor": "DIVAN_CHESTPLATE",
    "Divan Armor": "DIVAN_CHESTPLATE",
    "Strong Dragon Armor": "STRONG_DRAGON_CHESTPLATE",
    "Superior Dragon Armor": "SUPERIOR_DRAGON_CHESTPLATE",
    "Young Dragon Armor": "YOUNG_DRAGON_CHESTPLATE",
    "Wise Dragon Armor": "WISE_DRAGON_CHESTPLATE",
    "Unstable Dragon Armor": "UNSTABLE_DRAGON_CHESTPLATE",
    "Lapis Armor": "LAPIS_ARMOR_CHESTPLATE",
    "Angler Armor": "ANGLER_CHESTPLATE",
    "Backwater Armor": "BACKWATER_CHESTPLATE",
    "Shark Scale Armor": "SHARK_SCALE_CHESTPLATE",
    "Crimson Armor": "CRIMSON_CHESTPLATE",
    "Aurora Armor": "AURORA_CHESTPLATE",
    "Terror Armor": "TERROR_CHESTPLATE",
}
# Reviewed structural labels, not names of game items. Match the complete
# label (including its punctuation), never suppress potential item names by
# substring or remove real ambiguous/unknown-ID findings.
EDITORIAL_LABELS = frozenset(label.casefold() for label in (
    "Compare upgrades:", "Standard acquisition:", "Ironman acquisition:",
    "Scope:", "Exit milestone:", "Verification limits:", "Normal:", "Ironman:",
    "Berserk:", "Archer:", "Mage:", "Tank:", "Healer:",
    "Common failure and recovery:", "December 15 hotfix:", "Recommended:",
    "Hotbar:", "Required:", "Optional:", "Provisional:", "Equipment priority:",
    "Rift-specific hotbar:", "Patch 0.28:", "Weapon order:", "Farm building rule:",
    "Reforges:", "Method:", "Goal:", "Execution:",
    "Default budget strategy:", "HOTM build ideas (HOTM 7):", "Location choices:",
    "HOTM build ideas (HOTM 7; enhanced HOTM 9+):", "HOTM build ideas:",
    "Loop:", "Limitations:", "Default Ironman strategy:",
    "Consolidated X655 materials", "Next:",
))
COLOR = re.compile(r"§[0-9a-fk-or]", re.I)
WORDS = re.compile(r"[\w]+(?:['’][\w]+)*", re.UNICODE)
VALID_ID = re.compile(r"^[A-Za-z0-9_:\-;.]+$")

def clean(value):
    return COLOR.sub("", str(value)).strip()

def normalized(value):
    return clean(value).replace("’", "'").casefold()

class Matcher:
    def __init__(self, rows, world=(), supplements=()):
        self.by_id = {r["id"]: r for r in rows if VALID_ID.fullmatch(r["id"])}
        groups = defaultdict(list)
        for row in self.by_id.values():
            name = clean(row["name"])
            if 3 <= len(name) <= 100:
                groups[normalized(name)].append(row)
        self.groups = groups
        for r in world:
            if not r.get("auto_link", True):
                continue
            # Entity names are distinct from item IDs. Conflicts remain ambiguous.
            row={"id":"world:"+r["kind"]+"/"+r["id"],"name":r["name"],"rarity":None,"world":r["kind"]+"/"+r["id"]}
            for name in dict.fromkeys(normalized(n) for n in [r["name"], *r.get("aliases",[])]):
                if name.casefold() not in GENERIC and len(name)>=4:
                    groups[normalized(name)].append(row)
        official_ids=set(self.by_id)
        # Supplement-only IDs can be linked explicitly without creating ambiguous
        # automatic matches from historical items or pet templates.
        for row in supplements:
            if VALID_ID.fullmatch(row["id"]) and clean(row["name"]):
                self.by_id.setdefault(row["id"],row)
        for name,item_id in SET_ARTWORK.items():
            key=normalized(name)
            if item_id in official_ids and key not in groups:
                groups[key]=[{"id":"set:"+item_id,"name":name,"artwork_item":item_id,
                              "artwork_name":self.by_id[item_id]["name"]}]
        # Same-name base + STARRED_<base> pairs represent distinct catalog IDs
        # for the same equipment path. Use the base for ordinary references;
        # a qualified "starred ..." name or explicit ID can still select the
        # upgraded record. Any additional ID/entity invalidates this rule.
        starred_aliases = {}
        for key, candidates in list(groups.items()):
            if len(candidates) != 2 or any(r.get("world") or r["id"] not in official_ids for r in candidates):
                continue
            ids = {r["id"] for r in candidates}
            preferred = PREFERRED_VARIANTS.get(key)
            if preferred and ids == set(preferred):
                groups[key] = [self.by_id[preferred[0]]]
            else:
                base = next((i for i in ids if "STARRED_" + i in ids), None)
                if base:
                    groups[key] = [self.by_id[base]]
                    starred_aliases["starred " + key] = [self.by_id["STARRED_" + base]]
        for key, rows in starred_aliases.items():
            groups.setdefault(key, rows)
        # Keep unresolved full names in the trie to suppress shorter false matches.
        self.trie = {}
        for name in groups:
            self.add(name, name)
        for alias, item_id in ALIASES.items():
            key = normalized(alias)
            if item_id in official_ids and key not in groups:
                self.add(key, key)
                groups[key] = [self.by_id[item_id]]

    def add(self, name, key):
        node = self.trie
        for ch in name:
            node = node.setdefault(ch, {})
        node[None] = key

    def find(self, text, whole_label=False):
        # Casefold can expand Unicode characters; maintain offsets in original text.
        folded, offsets = [], []
        for i, ch in enumerate(text):
            for c in ch.replace("’", "'").casefold():
                folded.append(c)
                offsets.append(i)
        s = "".join(folded)
        i = 0
        while i < len(s):
            if i and (s[i-1].isalnum() or s[i-1] in "_'"):
                i += 1
                continue
            node = self.trie
            j = i
            best = None
            while j < len(s) and s[j] in node:
                node = node[s[j]]
                j += 1
                if None in node and (j == len(s) or not (s[j].isalnum() or s[j] in "_'")):
                    best = (j, node[None])
            if not best:
                i += 1
                continue
            j, key = best
            start, end = offsets[i], offsets[j-1]+1
            original = text[start:end]
            rows = self.groups[key]
            exact = whole_label and text.strip() == original
            # Single-word items require canonical capitalization unless explicitly
            # presented as a label. Common words are never auto-linked in prose.
            single = len(WORDS.findall(original)) <= 1
            blocked = key in GENERIC or (single and len(original)<4 and original not in ALIASES)
            canonical = any(clean(r["name"]) == original for r in rows)
            alias = any(normalized(a)==key and a==original for a in ALIASES)
            permitted = (not blocked or exact) and (not single or exact or canonical or alias)
            if permitted:
                if len(rows)==1:
                    yield start,end,rows[0],None
                else:
                    yield start,end,None,{"name":original,"ids":[r["id"] for r in rows],"reason":"ambiguous"}
            elif blocked and exact:
                yield start,end,None,{"name":original,"ids":[r["id"] for r in rows],"reason":"generic"}
            i = j

class GuideParser(HTMLParser):
    """Transform rendered safe Markdown, without reinterpreting existing markup."""
    SKIP = {"a","code","pre","script","style","h1","h2","h3","h4","h5","h6"}
    VOID = {"area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"}

    def __init__(self, matcher):
        super().__init__(convert_charrefs=True)
        self.matcher = matcher
        self.stack = []
        self.out = []
        self.counts = Counter()
        self.unresolved = Counter()
        self.seen = set()

    def handle_starttag(self, tag, attrs):
        raw = self.get_starttag_text()
        if tag == "a":
            href = dict(attrs).get("href") or ""
            if href.startswith("/items/"):
                item_id = unquote(href[len("/items/"):].strip("/"))
                row = self.matcher.by_id.get(item_id)
                if row:
                    self.counts[item_id] += 1
                    self.seen.add(item_id)
                    attrs = [(k,v) for k,v in attrs if k not in {"class","data-item-id","title"}]
                    rarity = str(row.get("rarity") or "").lower()
                    attrs += [("class","item-reference rarity-"+rarity),("data-item-id",item_id)]
                    raw = "<a"+"".join(" "+k+'="'+escape(v or "",quote=True)+'"' for k,v in attrs)+">"
                else:
                    self.unresolved[(item_id,(),"unknown explicit ID")] += 1
        self.out.append(raw)
        if tag not in self.VOID:
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        self.out.append(self.get_starttag_text())

    def handle_endtag(self, tag):
        self.out.append("</"+tag+">")
        if tag in self.stack:
            while self.stack:
                if self.stack.pop()==tag:
                    break

    def handle_data(self, text):
        if any(t in self.SKIP for t in self.stack):
            self.out.append(escape(text,quote=False))
            return
        label = bool(self.stack and self.stack[-1] in {"strong","td","th","li"})
        cursor=0
        for start,end,row,issue in self.matcher.find(text,label):
            self.out.append(escape(text[cursor:start],quote=False))
            value=escape(text[start:end],quote=False)
            if row:
                item_id=row["id"]
                if row.get("artwork_item"):
                    self.out.append('<span data-artwork-id="'+escape(row["artwork_item"],quote=True)+
                                    '" title="'+escape("Armor set preview: "+clean(row["artwork_name"]),quote=True)+
                                    '">'+value+'</span>')
                    cursor=end
                    continue
                if not row.get("world"):
                    self.counts[item_id]+=1
                # Keep repeated mentions inspectable, but use unobtrusive styling
                # after the first occurrence rather than nested/duplicated anchors.
                if row.get("world"):
                    self.out.append('<a class="world-reference" data-world-id="'+escape(row["world"],quote=True)+'" href="/world/'+escape(row["world"],quote=True)+'/">'+value+'</a>')
                    cursor=end
                    continue
                repeat = " item-repeat" if item_id in self.seen else ""
                self.seen.add(item_id)
                rarity=escape(str(row.get("rarity") or "").lower(),quote=True)
                self.out.append('<a class="item-reference rarity-'+rarity+repeat+'" data-item-id="'+escape(item_id,quote=True)+'" href="/items/'+quote(item_id,safe="")+'/">'+value+'</a>')
            else:
                self.out.append(value)
                self.unresolved[(issue["name"],tuple(issue["ids"]),issue["reason"])]+=1
            cursor=end
        self.out.append(escape(text[cursor:],quote=False))
        # Unmatched standalone emphasized labels are review candidates, not proof
        # that an item is absent. Many labels describe activities or statistics.
        if cursor==0 and self.stack and self.stack[-1]=="strong":
            candidate=text.strip()
            if 3<=len(candidate)<=100 and 1<=len(WORDS.findall(candidate))<=8 and candidate[0].isupper() and normalized(candidate) not in EDITORIAL_LABELS:
                self.unresolved[(candidate,(),"unmatched label")] += 1

def annotate(html,matcher):
    parser=GuideParser(matcher)
    parser.feed(html)
    parser.close()
    return "".join(parser.out),dict(parser.counts),[
        {"name":name,"candidate_ids":list(ids),"reason":reason,"occurrences":count}
        for (name,ids,reason),count in parser.unresolved.items()
    ]

class ReferenceIndex:
    """Rebuild all pages on first access and whenever the item snapshot changes."""
    def __init__(self,catalog,connect):
        self.catalog=catalog
        self.connect=connect
        self.lock=threading.Lock()
        self.last_check=0
        self.revision=None
        self.neu_revision=None
        self.pages={}
        self.error=None

    def refresh(self):
        with self.lock:
            if self.last_check and time.monotonic()-self.last_check<60:
                return
            self.last_check=time.monotonic()
            try:
                with self.connect() as conn:
                    snapshot=conn.execute("SELECT fetched_at FROM game_snapshots WHERE resource='items'").fetchone()
                    neu=conn.execute("SELECT fetched_at FROM neu_sync").fetchone()
                    neu_revision=neu["fetched_at"] if neu else None
                    if not snapshot or (snapshot["fetched_at"]==self.revision and neu_revision==self.neu_revision):
                        self.error=None
                        return
                    rows=conn.execute("SELECT id,name,rarity FROM game_items").fetchall()
                    supplements=conn.execute("""SELECT n.id,n.data->>'displayname' AS name,n.data->>'rarity' AS rarity FROM neu_items n
                        WHERE NOT EXISTS (SELECT 1 FROM game_items g WHERE g.id=n.id)
                        AND coalesce(n.data->>'displayname','')<>''""").fetchall()
                if not rows:
                    return
                from world_data import load_records
                matcher=Matcher(rows, load_records(), supplements)
                pages={}
                for g in self.catalog.ordered:
                    html,counts,issues=annotate(g.html,matcher)
                    world_ids=set(re.findall(r'data-world-id="([a-z-]+/[a-z0-9-]+)"',html))
                    world_ids.update(re.findall(r'href="/world/([a-z-]+/[a-z0-9-]+)/"',html))
                    pages[g.path]={"html":html,"counts":counts,"issues":issues,"source":g.source,"path":g.path,"world_ids":world_ids,"title":g.title,"profile":g.profile}
                self.pages=pages
                self.revision=snapshot["fetched_at"]
                self.neu_revision=neu_revision
                self.error=None
            except Exception as exc:
                self.error=type(exc).__name__

    def page(self,g):
        self.refresh()
        return self.pages.get(g.path,{}).get("html",g.html)

    def related_guides(self,kind,entity_id):
        self.refresh()
        matches={}
        for p in self.pages.values():
            count=p["counts"].get(entity_id,0) if kind=="item" else int(entity_id in p["world_ids"])
            if count and not p["source"].startswith("audits/"):
                matches[p["path"]]={"title":p["title"],"path":p["path"],"profile":p["profile"],"references":count}
        if kind=="world":
            # Curated links also work before the live item index is ready, and
            # are never counted as automatically rendered item/world mentions.
            from world_data import load_records, key_for
            record=next((r for r in load_records() if key_for(r)==entity_id),None)
            for path in (record or {}).get("guide_paths",[]):
                guide=getattr(self.catalog,"by_path",{}).get(path)
                if guide and not guide.source.startswith("audits/"):
                    matches.setdefault(path,{"title":guide.title,"path":path,"profile":guide.profile,"references":0})
                    matches[path]["curated"]=True
        return sorted(matches.values(),key=lambda m:(-m.get("curated",False),-m["references"],m["title"].casefold(),m["path"]))

    def report(self):
        self.refresh()
        pages=[{"source":p["source"],"path":p["path"],"mentions":sum(p["counts"].values()),"unique_items":len(p["counts"]),"items":p["counts"],"unresolved":p["issues"]} for p in self.pages.values()]
        issue_totals=Counter()
        for p in pages:
            for issue in p["unresolved"]:
                issue_totals[issue["reason"]]+=issue["occurrences"]
        return {"status":"ready" if self.revision else "waiting","snapshot":self.revision,"supplement_snapshot":self.neu_revision,"error":self.error,
                "unresolved_occurrences":sum(issue_totals.values()),"unresolved_by_reason":dict(issue_totals),
                "pages_expected":len(self.catalog.ordered),"pages_scanned":len(pages),
                "mentions":sum(p["mentions"] for p in pages),"unique_items":len({i for p in pages for i in p["items"]}),"unique_world_entities":len({i for p in self.pages.values() for i in p["world_ids"]}),"pages":pages}
