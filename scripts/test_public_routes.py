"""Offline smoke classifications. No browser or network required."""
import unittest
from scripts.public_routes import link_summary, findings, routes, script_problem, ORIGIN


class PublicRouteTests(unittest.TestCase):
    def setUp(self):
        self.ok = dict(status=200, heading=True, content=True, canonical=True,
                       scripts=[], exceptions=0, overflow={320: 0}, http={503: 1})

    def test_sitemap(self):
        urls = routes()
        self.assertIn(ORIGIN + "/avvisi", urls)
        self.assertIn(ORIGIN + "/albo/", urls)

    def test_internal_links_count_routes_separately_from_assets_and_api(self):
        paths = ["/", "/pnrr/", "/pnrr", "/pnrr/example", "/api/feeds/albo.xml",
                 "/assets/example.js", "/semantic/", "/pnrr/example/extra"]
        self.assertEqual(link_summary(paths), dict(route=3, api=1, resource=2, unmatched=1))

    def test_script_fallback(self):
        self.assertEqual(script_problem(200, "text/html; charset=UTF-8"),
                         "html-instead-of-script")
        self.assertIsNone(script_problem(200, "application/javascript; charset=utf-8"))
        self.assertEqual(script_problem(404, "text/html"), "http-404")
        self.assertEqual(script_problem(200, ""), "unexpected-mime")

    def test_canonical_is_not_render_evidence(self):
        row = dict(self.ok, boundary=True, scripts=[["Avvisi-old.js", "html-instead-of-script"]])
        self.assertEqual(findings(row), ["render-error", "javascript"])

    def test_keep_service_and_layout_failures_distinct(self):
        self.assertEqual(findings(self.ok), [])
        self.assertEqual(findings(dict(self.ok, overflow={320: 156})), ["overflow"])
        self.assertEqual(findings(dict(self.ok, exceptions=1)), ["javascript"])

    def test_missing_measurements(self):
        self.assertEqual(findings(dict(self.ok, error="TimeoutError", heading=False,
                                       canonical=False)),
                         ["incomplete", "empty-or-loading", "canonical"])


if __name__ == "__main__":
    unittest.main()
