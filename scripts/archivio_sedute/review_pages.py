"""Static, offline companion to an evidence report."""
from html import escape


def pages(report):
    data = report["input"]
    links, chapters = [], []
    for number, item in enumerate(report["agenda"], 1):
        links.append(f'<a href="#p{number}">{number}</a>')
        content = []
        if item["candidate"]:
            content.append(f'<p>Atto candidato da verificare · {escape(str(item["candidate"]["number"]))}</p>')
        for vote in data.get("votes", []):
            if item["id"] not in vote["items"]:
                continue
            content.append(f'<h3>Riscontri da verificare · {escape(vote["stage"])}</h3>')
            for account in vote["accounts"]:
                totals = " · ".join(f"{escape(k)} {v}" for k, v in account.get("totals", {}).items())
                content.append(f'<p><b>{escape(account["source"])}</b> · {escape(account["locator"])}<br>{totals}</p>')
            if any(row[0] == vote["id"] for row in report["conflicts"]):
                content.append("<strong>Fonti discordanti · esito da verificare</strong>")
        for turn in data.get("turns", []):
            if item["id"] in turn["items"]:
                speaker = turn.get("person") or "[oratore non identificato]"
                content.append(f'<p><b>{escape(speaker)}</b> · {escape(turn["status"])} · '
                               f'{turn["start"]/1000:g} s</p><blockquote>{escape(turn["text"])}</blockquote>')
        nav = []
        if number > 1:
            nav.append(f'<a href="#p{number-1}">← Precedente</a>')
        if number < len(report["agenda"]):
            nav.append(f'<a href="#p{number+1}">Successivo →</a>')
        chapters.append(f'<article id="p{number}" tabindex="-1"><small>ORDINE DEL GIORNO / {number:02}</small>'
                        f'<h2>{escape(item["title"])}</h2><p>{escape(item["locator"])}</p>'
                        f'{"".join(content)}<footer>{"".join(nav)}</footer></article>')
    sources = "".join(f"<dt>{escape(k)}</dt><dd>{escape(v)}</dd>" for k, v in data["sources"].items())
    return ("""<!doctype html><html lang="it"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'">
<title>’a Lumera · Fascicolo di lavoro</title>
<style>
body{margin:auto;padding:1.2rem;max-width:48rem;background:#faf8f2;color:#163937;
font:1rem/1.6 system-ui;overflow-wrap:anywhere}
h1,h2,blockquote{font-family:Georgia,serif;line-height:1.28;font-weight:normal}
h1{font-size:clamp(2rem,6vw,3rem)}h2{font-size:clamp(1.5rem,4vw,2rem)}
small,strong{color:#8a381d}small{letter-spacing:.1em}nav,footer{display:flex;flex-wrap:wrap;gap:.24rem}
a{display:inline-grid;place-items:center;min-width:2.65rem;min-height:2.75rem;color:#14514e}
a:hover,a:focus-visible{background:#154c48;color:white}
article,details{margin-top:1rem;padding:1.3rem 0;border-top:1px solid #9cadab}
article{display:none}article:target,main:not(:has(:target)) article:first-child{display:block}
footer{justify-content:space-between;margin-top:2rem}summary{cursor:pointer}dd{margin:0 0 1rem}
</style><body><small>’A LUMERA / FASCICOLO PRIVATO</small>"""
            + f'<h1>{escape(data["organ"])} · {escape(data["date"])}</h1>'
            + '<p>Ordine di convocazione. Trattazione e votazioni richiedono riscontri indipendenti.</p>'
            + '<nav aria-label="Punti convocati">' + "".join(links) + "</nav><main>"
            + "".join(chapters) + "</main><details><summary>Fonti e limiti</summary><dl>"
            + sources + "</dl></details></body></html>").encode()
