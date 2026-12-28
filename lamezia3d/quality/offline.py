"""Bundle the generated viewer for personal offline use. Needs esbuild on PATH."""

import base64
import html
import json
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]
src = root / "out"


def data(name, mime):
    return (
        "data:"
        + mime
        + ";base64,"
        + base64.b64encode((src / name).read_bytes()).decode()
    )


js = (
    (src / "viewer.mjs")
    .read_text()
    .replace('fetch("./index.json")', "fetch(INDEX)")
    .replace("loader.loadAsync(data.terrain)", "loader.loadAsync(TERRAIN)")
    .replace('loader.loadAsync("buildings.glb")', "loader.loadAsync(BLOCKS)")
    .replace('fetch("pick.json")', "fetch(PICKS)")
)
bundle = subprocess.run(
    [
        "esbuild",
        "--bundle",
        "--minify",
        "--alias:three=./vendor/build/three.module.min.js",
        "--format=iife",
    ],
    input=js,
    text=True,
    cwd=src,
    capture_output=True,
    check=True,
).stdout
page = (src / "index.html").read_text()
start = page.index('<link rel="stylesheet"')
end = page.index("</head>")
page = (
    page[:start] + "<style>" + (src / "style.css").read_text() + "</style>" + page[end:]
)
credits = (
    (src / "credits.txt").read_text() + "\n" + (src / "vendor/LICENSE").read_text()
)
page = page.replace(
    'href="credits.txt" target="_blank" rel="noopener"',
    'href="#fonti" onclick="document.getElementById(\'fonti\').showModal();return false"',
)
dialog = (
    '<dialog id="fonti" style="max-width:85vw"><form method="dialog"><button>Chiudi</button></form><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'
    + html.escape(credits)
    + "</pre></dialog>"
)
assets = {
    "INDEX": data("index.json", "application/json"),
    "PICKS": data("pick.json", "application/json"),
    "BLOCKS": data("buildings.glb", "model/gltf-binary"),
    "TERRAIN": data("terrain.glb", "model/gltf-binary"),
}
script = (
    "".join("const " + k + "=" + json.dumps(v) + ";" for k, v in assets.items())
    + bundle
)
page = page.replace("</body>", dialog + "<script>" + script + "</script></body>")
(root / "Lamezia-3D.html").write_text(page)
