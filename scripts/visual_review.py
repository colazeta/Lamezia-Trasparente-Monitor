"""Confronto esplicito delle viste iniziali. Nessuna scrittura sul sito."""
import argparse
import asyncio
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import shutil

if __package__:
    from . import public_routes
else:
    import public_routes


REGISTRY = Path(__file__).resolve().parents[1] / "docs/design/versions"
READY = {
    "legalita-c8": (".c8-key", ".c8-matrix"),
    "vivere-lamezia-a": (".va-page .va-days button[aria-pressed=true]",),
    "home-civic-service": (".civic-service-home #home-title",),
    "osservatorio-d2": ('[data-osservatorio="D2"] #all .entries',),
}
SIZES = [(w, {320: 740, 390: 844}.get(w, 900)) for w in public_routes.WIDTHS]


def origin(value):
    if value == public_routes.ORIGIN:
        return value
    match = re.fullmatch(r"http://127\.0\.0\.1:([1-9][0-9]{0,4})", value)
    if not match or int(match[1]) > 65535:
        raise ValueError("Usare la produzione o http://127.0.0.1:PORTA")
    return value


def route(identifier, registry):
    if identifier not in READY:
        raise ValueError("Versione senza selettori di verifica")
    item = json.loads((registry / (identifier + ".json")).read_text(encoding="utf-8"))
    path = item["path"]
    if item["id"] != identifier or not re.fullmatch(r"/(?:[a-z0-9-]+(?:/[a-z0-9-]+)*)?", path):
        raise ValueError("Identificativo o rotta non validi")
    return path


def compare(reference, current):
    from PIL import Image, ImageChops
    with Image.open(reference) as before, Image.open(current) as after:
        if before.format != "PNG" or after.format != "PNG" or before.size != after.size:
            raise ValueError("Confrontare solo PNG delle stesse dimensioni")
        diff = ImageChops.difference(before.convert("RGBA"), after.convert("RGBA"))
        mask = diff.getchannel(0)
        for channel in (1, 2, 3):
            mask = ImageChops.lighter(mask, diff.getchannel(channel))
        total = before.width * before.height
        return {"changed": total - mask.histogram()[0], "pixels": total}


async def capture(browser, url, identifier, theme, output, baseline):
    context = await browser.new_context(
        locale="it-IT", timezone_id="Europe/Rome", color_scheme=theme,
        reduced_motion="reduce", device_scale_factor=1, service_workers="block",
        viewport=dict(width=SIZES[0][0], height=SIZES[0][1]),
    )
    try:
        await context.add_init_script(f"localStorage.setItem('rlt-theme', '{theme}')")
        page = await context.new_page()
        page.set_default_timeout(15000)
        response = await page.goto(url, wait_until="domcontentloaded", timeout=60000)
        if not response or response.status != 200 or page.url != url or response.request.redirected_from:
            raise ValueError("Pagina non disponibile o reindirizzata")
        await page.wait_for_function(
            "theme => document.documentElement.style.colorScheme === theme", arg=theme)
        rows = []
        for width, height in SIZES:
            await page.set_viewport_size(dict(width=width, height=height))
            for selector in READY[identifier]:
                await page.locator(selector).first.wait_for(state="visible")
            await page.evaluate("""async () => {
                await document.fonts.ready;
                await Promise.all([...document.images].filter(img =>
                    img.loading !== 'lazy' || img.getBoundingClientRect().top < innerHeight
                ).map(img => img.decode().catch(() => null)));
                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            }""")
            if page.url != url:
                raise ValueError("Rotta cambiata durante la verifica")
            name = f"{identifier}-{theme}-{width}x{height}.png"
            png = await page.screenshot(path=output / name, animations="disabled", caret="hide")
            row = dict(file=name, theme=theme, width=width, height=height,
                       sha256=hashlib.sha256(png).hexdigest(),
                       overflow=await page.evaluate("document.documentElement.scrollWidth - innerWidth"))
            if baseline:
                row["comparison"] = compare(baseline / name, output / name)
            rows.append(row)
        return rows
    finally:
        await context.close()


async def receipt(browser):
    context = await browser.new_context(service_workers="block")
    try:
        return await public_routes.revision(context)
    finally:
        await context.close()


async def collect(browser, args):
    path = route(args.id, REGISTRY)
    remote = args.base == public_routes.ORIGIN
    report = dict(id=args.id, url=args.base + path, start=None, end=None, stable=None,
                  capturedAt=datetime.now(timezone.utc).isoformat(), rows=[])
    if remote:
        report["start"] = await receipt(browser)
    for theme in ("light", "dark"):
        report["rows"].extend(await capture(browser, report["url"], args.id, theme,
                                            args.output, args.compare))
    if remote:
        report["end"] = await receipt(browser)
        report["stable"] = report["start"] == report["end"]
    return report


async def run(args):
    from playwright.async_api import async_playwright
    if args.compare and not args.compare.is_dir():
        raise ValueError("Cartella di riferimento assente")
    args.output.mkdir(parents=True, exist_ok=True)
    if any(args.output.iterdir()):
        raise ValueError("La cartella di destinazione deve essere vuota")
    async with async_playwright() as engine:
        browser = await engine.chromium.launch(executable_path=shutil.which("chromium"))
        try:
            report = await asyncio.wait_for(collect(browser, args), timeout=240)
        finally:
            await browser.close()
    manifest = args.output / "manifest.json"
    manifest.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(manifest)
    if report["stable"] is False:
        raise ValueError("Rilascio cambiato durante le catture, ripetere la verifica")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("id", choices=sorted(READY))
    parser.add_argument("--base", type=origin, default=public_routes.ORIGIN)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--compare", type=Path)
    try:
        asyncio.run(run(parser.parse_args()))
    except (OSError, ValueError, TimeoutError) as error:
        parser.exit(1, f"Verifica incompleta: {error}\n")
