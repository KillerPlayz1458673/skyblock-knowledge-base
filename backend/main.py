"""SkyBlock Atlas API: local guides, catalog, search and database foundation."""
from contextlib import asynccontextmanager
from pathlib import Path
import os
from fastapi import FastAPI, HTTPException, Query, Request
from catalog import Catalog
import game_data
import world_data
import neu_data
import item_artwork
from profile_data import router as profile_router
from threading import Thread
from item_links import ReferenceIndex


def database_check(initialize=False):
    url = os.environ.get("DATABASE_URL")
    if not url:
        # Unit tests and standalone development only; compose always supplies DATABASE_URL.
        return "not-configured"
    import psycopg
    with psycopg.connect(url, connect_timeout=5) as conn:
        with conn.cursor() as cur:
            if initialize:
                cur.execute("CREATE TABLE IF NOT EXISTS app_meta (key text PRIMARY KEY, value text NOT NULL)")
                cur.execute("INSERT INTO app_meta (key,value) VALUES (%s,%s) ON CONFLICT (key) DO NOTHING", ("schema_version", "1"))
            cur.execute("SELECT 1")
            cur.fetchone()
    return "ok"


@asynccontextmanager
async def lifespan(app: FastAPI):
    root = Path(os.environ.get("CONTENT_DIR", "/content"))
    app.state.catalog = Catalog(root)
    app.state.revision = (root / ".source-revision").read_text().strip() if (root / ".source-revision").is_file() else "local"
    database_check(initialize=True)
    sync = game_data.start() if os.environ.get('DATABASE_URL') else None
    if sync:
        world_data.initialize()
        neu_data.initialize()
        Thread(target=neu_data.worker,args=(sync[0],),daemon=True,name='neu-sync').start()
    app.state.references = ReferenceIndex(app.state.catalog, game_data.connect) if sync else None
    try:
        yield
    finally:
        if sync:
            sync[0].set()
            sync[1].join(timeout=2)


app = FastAPI(title="SkyBlock Atlas API", version="0.7.1", lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)
app.include_router(profile_router)


@app.get("/api/health")
def health(request: Request):
    try:
        database = database_check()
    except Exception:
        raise HTTPException(status_code=503, detail="Database unavailable")
    meta = request.app.state.catalog.metadata()
    return {"status": "ok", "database": database, "guide_count": meta["guide_count"], "audit_count": meta["audit_count"], "revision": request.app.state.revision, "version": "0.7.1"}


@app.get("/api/catalog")
def catalog(request: Request):
    return {**request.app.state.catalog.metadata(), "revision": request.app.state.revision, "version": "0.7.1"}


@app.get("/api/guide")
def guide(request: Request, path: str = Query(..., min_length=1, max_length=1024)):
    g = request.app.state.catalog.get(path)
    if not g:
        raise HTTPException(status_code=404, detail="Guide not found")
    return {**g.summary(), "html": request.app.state.references.page(g) if request.app.state.references else g.html, "headings": g.headings}


@app.get("/api/search")
def search(request: Request, q: str = Query("", max_length=200)):
    return {"query": q, "results": request.app.state.catalog.search(q)}


@app.get("/api/link-audit")
def link_audit(request: Request):
    # Read-only report of unresolved local links, not a verification of external sources.
    c = request.app.state.catalog
    return {"count": len(c.unresolved), "links": c.unresolved}

app.include_router(game_data.router)
app.include_router(item_artwork.router)


@app.get("/api/item-reference-audit")
def item_reference_audit(request: Request):
    index = request.app.state.references
    if not index:
        return {"status":"waiting","pages_scanned":0}
    return index.report()

app.include_router(world_data.router)


@app.get("/api/related-guides")
def related_guides(request: Request, kind: str=Query(...,pattern="^(item|world)$"),
                   entity_id: str=Query(...,min_length=1,max_length=150)):
    index=request.app.state.references
    if not index:
        return {"status":"waiting","guides":[]}
    guides=index.related_guides(kind,entity_id)
    return {"status":"ready" if index.revision or guides else "waiting","guides":guides}

