"""Render real desktop and narrow browser previews on an isolated local server."""

import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

url, destination = sys.argv[1:]
with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path="/usr/bin/chromium",
        args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
    )
    for width, height in [(1440, 900), (390, 844)]:
        page = browser.new_page(
            viewport={"width": width, "height": height}, has_touch=width < 500
        )
        errors = []
        page.on("pageerror", lambda error, errors=errors: errors.append(str(error)))
        start = time.monotonic()
        page.goto(url)
        page.wait_for_selector("canvas[data-ready=true]", timeout=90000)
        print(
            width,
            round(time.monotonic() - start, 2),
            page.locator("canvas").evaluate("(c)=>({...c.dataset})"),
            flush=True,
        )
        for label in ["comune", "nicastro", "copertura"]:
            if label == "nicastro":
                page.select_option("#lab", "0")
            if label == "copertura":
                page.click("#dashboard")
                assert page.locator("#map rect").count() == 209
            page.wait_for_timeout(1200)
            page.screenshot(path=str(Path(destination) / f"{label}-{width}.png"))
        assert not errors, errors
        page.close()
    browser.close()
