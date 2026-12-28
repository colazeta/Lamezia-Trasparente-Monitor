"""Opt-in Chromium smoke from a clean session. No writes to the site or tracker."""
import argparse
import asyncio
from collections import Counter
import json
from pathlib import Path
import re
import shutil
import sys
from urllib.parse import urlsplit
from xml.etree import ElementTree

WEB = Path(__file__).resolve().parents[1] / "artifacts/lamezia-trasparente"
ORIGIN = json.loads((WEB / "src/config/production.json").read_text())["origin"]
WIDTHS = (320, 360, 390, 768, 1024, 1280, 1440, 1920)
ERROR = "Questa sezione non è disponibile al momento"


def routes():
    root = ElementTree.parse(WEB / "public/sitemap.xml")
    urls = [e.text for e in root.findall(".//{*}loc")]
    if not urls or len(set(urls)) != len(urls):
        raise ValueError("Empty or repeated sitemap locations")
    for url in urls:
        if not url or not re.fullmatch(re.escape(ORIGIN) + r"[/a-zA-Z0-9_-]*", url):
            raise ValueError("Unexpected sitemap location")
    return urls


def route_pattern():
    # Literal paths declared by this project's Wouter router. Unknowns require review.
    router = (WEB / "src/Router.tsx").read_text()
    patterns = []
    for path in re.findall(r'\bpath="(/[^"]*)"', router):
        pieces = ["[^/]+" if part.startswith(":") else ".*" if part == "*" else re.escape(part)
                  for part in path.split("/")]
        patterns.append("/".join(pieces))
    if not patterns:
        raise ValueError("No router declarations")
    return re.compile("(?:" + "|".join(patterns) + ")")


ROUTER = route_pattern()
STATIC_DIRECTORIES = {
    "/" + file.parent.relative_to(WEB / "public").as_posix()
    for file in (WEB / "public").rglob("index.html")
}


def link_summary(paths):
    counts = Counter()
    for path in {item.rstrip("/") or "/" for item in paths}:
        if ROUTER.fullmatch(path):
            counts["route"] += 1
        elif path.startswith("/api/"):
            counts["api"] += 1
        elif path in STATIC_DIRECTORIES or "." in path.rsplit("/", 1)[-1]:
            counts["resource"] += 1
        else:
            counts["unmatched"] += 1
    return counts


def script_problem(status, content_type):
    if status != 200:
        return f"http-{status}"
    mime = content_type.partition(";")[0].strip().lower()
    if mime == "text/html":
        return "html-instead-of-script"
    if mime not in ("text/javascript", "application/javascript"):
        return "unexpected-mime"
    return None


def findings(row):
    flags = []
    if row.get("status") != 200 or row.get("error"):
        flags.append("incomplete")
    if row.get("boundary"):
        flags.append("render-error")
    if not row.get("heading") or not row.get("content"):
        flags.append("empty-or-loading")
    if not row.get("canonical"):
        flags.append("canonical")
    if row["scripts"] or row["exceptions"]:
        flags.append("javascript")
    if row.get("links", {}).get("unmatched"):
        flags.append("unmatched-link")
    if any(row["overflow"].values()):
        flags.append("overflow")
    return flags


async def revision(context):
    page = await context.new_page()
    url = ORIGIN + "/deploy-provenance.json"
    try:
        await page.set_extra_http_headers({"Cache-Control": "no-cache"})
        response = await page.goto(url, wait_until="commit", timeout=30000)
        if not response or response.url != url or response.status != 200 or response.request.redirected_from:
            raise ValueError("Missing or redirected receipt")
        data = await response.json()
    finally:
        await page.close()
    if (data.get("publicUrl") != ORIGIN or
            data.get("repository") != "colazeta/Lamezia-Trasparente-Monitor" or
            not re.fullmatch("[0-9a-f]{40}", data.get("commitSha", ""))):
        raise ValueError("Invalid receipt")
    return data["commitSha"]


async def inspect(context, url):
    from playwright.async_api import Error
    page = await context.new_page()
    row = dict(path=urlsplit(url).path or "/", scripts=[], exceptions=0,
               http=Counter(), overflow={})

    def script(request, problem):
        if request.resource_type == "script" and request.url.startswith(ORIGIN + "/assets/"):
            name = urlsplit(request.url).path.split("/")[-1]
            row["scripts"].append([name if re.fullmatch(r"[\w.-]+", name) else "asset", problem])

    def observe(response):
        if response.status >= 400 and response.url.startswith(ORIGIN + "/"):
            row["http"][response.status] += 1
        if response.request.resource_type == "script":
            problem = script_problem(response.status, response.headers.get("content-type", ""))
            if problem:
                script(response.request, problem)

    page.on("response", observe)
    page.on("requestfailed", lambda req: script(req, "failed"))
    page.on("pageerror", lambda _: row.update(exceptions=row["exceptions"] + 1))
    try:
        response = await page.goto(url, wait_until="domcontentloaded", timeout=60000)
        row["status"] = response.status if response else None
        await page.locator("main h1").first.wait_for(timeout=30000)
        await page.wait_for_timeout(1200)
        row.update(await page.evaluate("""({url, error}) => {
          const h = document.querySelector('main h1')?.innerText.trim();
          const canonical = document.querySelector('link[rel=canonical]')?.href;
          const links = Array.from(document.links).filter(a => a.origin === location.origin);
          return {
            heading: Boolean(h), boundary: h === error,
            content: Boolean(document.querySelector('main')?.innerText.trim()),
            canonical: canonical?.replace(/\\/$/,'') === url.replace(/\\/$/,''),
            links: links.map(a => a.pathname),
            transfer: performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)
          };
        }""", dict(url=url, error=ERROR)))
        row["links"] = link_summary(row["links"])
        for width in WIDTHS:
            await page.set_viewport_size(dict(width=width, height=900))
            await page.wait_for_timeout(180)
            row["overflow"][width] = await page.evaluate("document.documentElement.scrollWidth-innerWidth")
    except Error as exc:
        row["error"] = type(exc).__name__
    finally:
        await page.close()
    row["flags"] = findings(row)
    return row


async def rehearse(context):
    """Simulate HTML in place of one lazy JS asset in a disposable tab only."""
    page = await context.new_page()
    documents = []
    injected = []
    url = ORIGIN + "/avvisi/?probe=release#check"

    async def substitute(route):
        injected.append(True)
        await route.fulfill(status=200, content_type="text/html", body="<!doctype html>")

    page.on("request", lambda r: documents.append(r.url) if r.resource_type == "document" else None)
    asset = re.compile(re.escape(ORIGIN) + r"/assets/Avvisi-[\w-]+\.js$")
    await page.route(asset, substitute)
    try:
        await page.goto(url, wait_until="domcontentloaded", timeout=60000)
        await page.get_by_text(ERROR, exact=True).wait_for(timeout=30000)
        button = page.get_by_role("button", name="Ricarica la pagina", exact=True)
        await button.wait_for(timeout=5000)
        if not injected or len(documents) != 1:
            raise ValueError("Failure not isolated or unexpected automatic navigation")
        await page.unroute(asset, substitute)
        before = page.url
        async with page.expect_navigation(wait_until="domcontentloaded", timeout=60000):
            await button.click(timeout=5000)
        heading = page.locator("main h1").first
        await heading.wait_for(timeout=30000)
        await page.wait_for_timeout(1200)
        if (len(documents) != 2 or before != url or page.url != url or
                (await heading.inner_text()).strip() in ("", ERROR)):
            raise ValueError("Single reload did not restore the page and URL")
        return {"injected": len(injected), "documents": len(documents), "urlPreserved": True}
    finally:
        await page.close()


async def collect(urls, simulate=False):
    from playwright.async_api import async_playwright
    async with async_playwright() as engine:
        browser = await engine.chromium.launch(executable_path=shutil.which("chromium"))
        context = await browser.new_context(locale="it-IT", viewport=dict(width=1280, height=900))
        start = await revision(context)
        limit = asyncio.Semaphore(3)

        async def sample(url):
            async with limit:
                return await inspect(context, url)

        recovery = await rehearse(context) if simulate else None
        rows = await asyncio.gather(*(sample(url) for url in urls))
        end = await revision(context)
        await browser.close()
        return dict(start=start, end=end, stable=start == end, recovery=recovery, rows=rows)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("paths", nargs="*", help="Exact sitemap paths, all if omitted")
    parser.add_argument("--rehearse", action="store_true", help="Also test one manual reload on Avvisi")
    args = parser.parse_args()
    available = {urlsplit(u).path or "/": u for u in routes()}
    if not set(args.paths) <= available.keys():
        parser.error("Use a path from the public sitemap")
    result = asyncio.run(collect([available[p] for p in dict.fromkeys(args.paths or available)], args.rehearse))
    print(json.dumps(result, indent=2))
    if not result["stable"] or any("incomplete" in row["flags"] for row in result["rows"]):
        sys.exit(1)
