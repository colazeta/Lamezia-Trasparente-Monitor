import json
from pathlib import Path
import unittest
from snpa_catalog_discovery import discover as parse, check_catalog, retained_edition, read_catalog, NoRedirect, CATALOG
from tempfile import TemporaryDirectory
from unittest.mock import patch

ACTUAL=(Path(__file__).parent / "fixtures/snpa-catalog.html").read_text(encoding="utf-8")
def discover(html, retained=2026): return parse(html, retained)
NEW='<div class="card-content"><div class="card-meta"><div class="card-date">29/10/2027</div></div><div class="card-title">Consumo di suolo, ecosistemi urbani e stato del territorio. Edizione 2027</div><div class="card-body">Report Ambientali SNPA n. 54/2027 - ISBN</div><a href="https://www.snpambiente.it/pubblicazioni/report-snpa/consumo-di-suolo-ecosistemi-urbani-e-stato-del-territorio-edizione-2027/" class="read-more">Leggi di più</a></div>'
def wrap(content):return '<div class="article-list">'+content+'</div>'
class CatalogTests(unittest.TestCase):
 def test_primary_catalog_excerpt(self):
  result=discover(ACTUAL)
  self.assertEqual(result["status"],"retained_latest_visible")
  self.assertEqual([x["edition"] for x in result["visible_reports"]],[2026,2025,2024])
  self.assertEqual([x["report"] for x in result["visible_reports"]],[50,46,43])
  self.assertFalse(result["content_verified"])
  self.assertFalse(result["publish"])
 def test_next_catalog_edition_is_candidate_only(self):
  for page in [wrap(NEW),ACTUAL.rsplit("</div>",1)[0]+NEW+"</div>"]:
   result=discover(page)
   self.assertEqual(result["latest_visible_edition"],2027)
   self.assertEqual(result["status"],"new_candidate")
   self.assertFalse(result["publish"])
 def test_announcement_ignored(self):
  page=ACTUAL.rsplit("</div>",1)[0]+NEW.replace("Report Ambientali SNPA n.","Presentazione del rapporto")+"</div>"
  self.assertEqual(discover(page)["latest_visible_edition"],2026)
 def test_invalid_domain_and_year_rejected(self):
  for page in [NEW.replace("www.snpambiente.it","example.org"),NEW.replace("54/2027","54/2026"),NEW.replace("29/10/2027","29/10/2026")]:
   with self.assertRaises(ValueError):discover(wrap(page))
 def test_conflicting_reports_rejected(self):
  with self.assertRaises(ValueError):discover(wrap(NEW+NEW.replace("54/2027","55/2027")))
 def test_no_catalog_or_older_unknown(self):
  for page in ["<html>no reports</html>",ACTUAL]:
   with self.assertRaises(ValueError):discover(page,retained=2028)
 def test_truncated_card_rejected(self):
  with self.assertRaises(ValueError):discover(ACTUAL.rsplit("</div>",2)[0])

 def test_receipt_source_and_catalog_failures(self):
  with TemporaryDirectory() as folder:
   for name,f in [("source",lambda: (_ for _ in ()).throw(OSError("must not log raw response"))),("format",lambda:"<html/>")]:
    path=Path(folder)/f"{name}.json"
    self.assertEqual(check_catalog(2026,path,f,source_mode="offline_fixture"),1)
    result=json.loads(path.read_text())
    self.assertEqual(result["status"],"unavailable")
    self.assertEqual(result["reason"],"source_unavailable" if name=="source" else "unrecognized_catalog")
    self.assertFalse(result["publish"])
    self.assertNotIn("must not log",path.read_text())

 def test_receipt_is_not_an_approval(self):
  with TemporaryDirectory() as folder:
   for name,html,code in [("current",ACTUAL,0),("new",wrap(NEW),1)]:
    path=Path(folder)/f"{name}.json"
    self.assertEqual(check_catalog(2026,path,lambda:html,source_mode="offline_fixture"),code)
    result=json.loads(path.read_text())
    self.assertFalse(result["publish"])
    self.assertFalse(result["content_verified"])
    self.assertEqual(result["source_mode"],"offline_fixture")
    self.assertRegex(result["checked_at"],r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$")
    with self.assertRaises(FileExistsError):check_catalog(2026,path,lambda:html,source_mode="offline_fixture")

 def test_retained_snapshot(self):
  self.assertEqual(retained_edition(),2026)
  with TemporaryDirectory() as folder:
   p=Path(folder)/"snapshot.json"
   p.write_text(json.dumps({"edition":2027,"year":2024,"code":"079160"}))
   with self.assertRaises(ValueError):retained_edition(p)


 def test_invalid_retained_snapshot_never_fetches(self):
  with TemporaryDirectory() as folder, patch("snpa_catalog_discovery.read_catalog") as read:
   receipt=Path(folder)/"receipt.json"
   self.assertEqual(check_catalog(None,receipt,read),1)
   read.assert_not_called()
   self.assertEqual(json.loads(receipt.read_text())["reason"],"retained_snapshot_invalid")

 def test_bounded_transport_rejects_redirect_and_truncation(self):
  self.assertIsNone(NoRedirect().redirect_request(None,None,302,"",{}, "https://example.org/"))
  with patch("snpa_catalog_discovery.build_opener") as factory:
   response=factory.return_value.open.return_value.__enter__.return_value
   response.status=200
   response.geturl.return_value=CATALOG
   response.read.return_value=b"<html/>"
   self.assertEqual(read_catalog(),"<html/>")
   factory.return_value.open.assert_called_once_with(CATALOG,timeout=20)
   response.read.assert_called_once_with(2_000_001)
   response.read.return_value=b"x"*2_000_001
   with self.assertRaises(ValueError):read_catalog()
   response.geturl.return_value="https://example.org/"
   with self.assertRaises(ValueError):read_catalog()

if __name__=="__main__":unittest.main()
