"""Write a deterministic XLSX alongside each research ZIP, with no build-time pip install."""

import csv
import io
import json
import sys
import zipfile
from xml.sax.saxutils import escape

SHEET = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
OFFICE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
PACKAGE = "http://schemas.openxmlformats.org/package/2006/relationships"
TYPES = "http://schemas.openxmlformats.org/package/2006/content-types"
MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml."
STYLES = f"""<styleSheet xmlns="{SHEET}">
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF16483E"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="1"><border/></borders>
<cellStyleXfs count="1"><xf fontId="0" fillId="0" borderId="0" numFmtId="0"/></cellStyleXfs>
<cellXfs count="3">
<xf xfId="0" fontId="0" fillId="0" borderId="0" numFmtId="0"/>
<xf xfId="0" fontId="1" fillId="2" borderId="0" numFmtId="0" applyFont="1" applyFill="1"/>
<xf xfId="0" fontId="0" fillId="0" borderId="0" numFmtId="0" applyAlignment="1"><alignment wrapText="1" vertical="center"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>"""


def column(n):
    letters = ""
    while n:
        n, remainder = divmod(n - 1, 26)
        letters = chr(65 + remainder) + letters
    return letters


def worksheet(rows, widths, height):
    end = f"{column(len(widths))}{len(rows)}"
    cols = "".join(f'<col min="{i}" max="{i}" width="{width}" customWidth="1"/>'
                   for i, width in enumerate(widths, 1))
    body = []
    for r, row in enumerate(rows, 1):
        body.append(f'<row r="{r}" ht="{24 if r == 1 else height}" customHeight="1">')
        for c, value in enumerate(row, 1):
            ref = f"{column(c)}{r}"
            if value is None:
                continue
            if type(value) in (float, int):
                body.append(f'<c r="{ref}" t="n"><v>{value}</v></c>')
            else:
                # An ISTAT code is text, even when it contains only digits.
                style = 1 if r == 1 else (2 if height > 24 else 0)
                body.append(f'<c r="{ref}" t="inlineStr" s="{style}"><is><t>{escape(str(value))}</t></is></c>')
        body.append("</row>")
    return f"""<worksheet xmlns="{SHEET}"><dimension ref="A1:{end}"/>
<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<cols>{cols}</cols><sheetData>{''.join(body)}</sheetData><autoFilter ref="A1:{end}"/></worksheet>"""


def render(files):
    records = json.loads(files["data.json"])
    fields = list(records[0])
    meta = json.loads(files["metadata.json"])
    dictionary = list(csv.reader(io.StringIO(files["dictionary.csv"]), delimiter=";"))
    notes = [
        ["Informazione", "Dettaglio"],
        ["Serie", meta["title"]], ["Territorio", meta["territory"]["name"]],
        ["Periodo", meta["period"]], ["Unità", meta["unit"]],
        ["Fonte", meta["source"]], ["Indirizzo", meta["sourceUrl"]],
        ["Metodo", meta["method"]], ["Limiti", meta["caveat"]],
        ["Celle vuote", "Dato mancante nella fonte. Lo zero indica un valore osservato."],
        ["Licenza", meta.get("licenceNote") or meta["licence"]], ["Condizioni", meta["licenceUrl"]],
        ["Edizione", meta["version"]], ["Scheda di ’a Lumera", meta["citationUrl"]],
    ]
    tables = [
        ("Dati", [fields] + [[row[k] for k in fields] for row in records],
         [max(18, len(k) + 6) for k in fields], 20),
        ("Dizionario", dictionary, [32, 24, 82], 60),
        ("Fonti e metodo", notes, [26, 90], 76),
    ]
    links = [("styles", "styles.xml")]
    sheets = []
    overrides = [("workbook.xml", "sheet.main"), ("styles.xml", "styles")]
    contents = {"xl/styles.xml": STYLES}
    for i, (name, rows, widths, height) in enumerate(tables, 1):
        path = f"worksheets/sheet{i}.xml"
        links.append(("worksheet", path))
        overrides.append((path, "worksheet"))
        sheets.append(f'<sheet name="{name}" sheetId="{i}" r:id="rId{i + 1}"/>')
        contents["xl/" + path] = worksheet(rows, widths, height)
    types = "".join(f'<Override PartName="/xl/{path}" ContentType="{MIME}{kind}+xml"/>'
                    for path, kind in overrides)
    contents["[Content_Types].xml"] = f"""<Types xmlns="{TYPES}">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>{types}</Types>"""
    contents["_rels/.rels"] = f'<Relationships xmlns="{PACKAGE}"><Relationship Id="rId1" Type="{OFFICE}/officeDocument" Target="xl/workbook.xml"/></Relationships>'
    contents["xl/workbook.xml"] = f'<workbook xmlns="{SHEET}" xmlns:r="{OFFICE}"><sheets>{"".join(sheets)}</sheets></workbook>'
    rels = "".join(f'<Relationship Id="rId{i}" Type="{OFFICE}/{kind}" Target="{path}"/>'
                   for i, (kind, path) in enumerate(links, 1))
    contents["xl/_rels/workbook.xml.rels"] = f'<Relationships xmlns="{PACKAGE}">{rels}</Relationships>'
    output = io.BytesIO()
    with zipfile.ZipFile(output, "w") as archive:
        for path, xml in contents.items():
            entry = zipfile.ZipInfo(path)
            entry.create_system = 3
            archive.writestr(entry, xml.encode("utf-8"), zipfile.ZIP_DEFLATED)
    return output.getvalue()


if __name__ == "__main__":
    sys.stdout.buffer.write(render(json.load(sys.stdin.buffer)))
