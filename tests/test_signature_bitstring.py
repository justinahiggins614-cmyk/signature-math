"""Validate the canonical Signature bitstring everywhere it is embedded.

Canonical source: data/signature-bitstring.json (12x12 = 144 cells,
13 ones, 131 zeros; rows top-to-bottom, columns left-to-right,
origin top-left). The embedded copies in api.json, the index.html
fallback grid, and verify.html must match it bit for bit, at the
exact same positions -- matching counts alone are not enough.

Run: python3 -m unittest discover -s tests -v
"""

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Frozen canonical geometry. Changing these rows changes the Signature.
EXPECTED_ROWS = [
    "000000000000",
    "000000000000",
    "000000000000",
    "000000000000",
    "000000011100",
    "001111011000",
    "001000100000",
    "010001000000",
    "000000000000",
    "000000000000",
    "000000000000",
    "000000000000",
]
EXPECTED_ONES_POSITIONS = [55, 56, 57, 62, 63, 64, 65, 67, 68, 74, 78, 85, 89]


def load_json(relpath):
    return json.loads((ROOT / relpath).read_text(encoding="utf-8"))


class CanonicalBitstringTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.canonical = load_json("data/signature-bitstring.json")
        cls.api = load_json("api.json")
        cls.manifest = load_json("JAH-NETWORK-MANIFEST.json")
        cls.index_html = (ROOT / "index.html").read_text(encoding="utf-8")
        cls.verify_html = (ROOT / "verify.html").read_text(encoding="utf-8")

    def assert_canonical(self, bitstring, where):
        self.assertEqual(len(bitstring), 144, where)
        self.assertEqual(set(bitstring), {"0", "1"}, where)
        self.assertEqual(bitstring.count("1"), 13, where)
        self.assertEqual(bitstring.count("0"), 131, where)
        self.assertEqual(
            [i for i, bit in enumerate(bitstring) if bit == "1"],
            EXPECTED_ONES_POSITIONS,
            where,
        )
        self.assertEqual(bitstring, self.canonical["bitstring"], where)

    def test_canonical_source_geometry_is_frozen(self):
        self.assertEqual(self.canonical["rows"], EXPECTED_ROWS)
        self.assertEqual("".join(self.canonical["rows"]), self.canonical["bitstring"])
        self.assertEqual(self.canonical["ones"], 13)
        self.assertEqual(self.canonical["zeros"], 131)
        self.assert_canonical(self.canonical["bitstring"], "data/signature-bitstring.json")

    def test_api_embedded_bitstring_matches_canonical_exactly(self):
        self.assert_canonical(self.api["grid"]["bitstring"], "api.json grid.bitstring")
        self.assertEqual(self.api["counts"]["bitstring_ones"], 13)
        self.assertEqual(self.api["counts"]["bitstring_zeros"], 131)
        self.assertEqual(self.api["grid"]["bitstring_length"], 144)
        self.assertEqual(self.api["grid"]["bitstring_ones"], 13)
        self.assertEqual(self.api["grid"]["bitstring_zeros"], 131)

    def test_index_html_fallback_matches_canonical_exactly(self):
        match = re.search(
            r'<div class="bitstring" id="bitstring">([01<>/br\s]+)</div>',
            self.index_html,
        )
        self.assertIsNotNone(match, "index.html bitstring fallback not found")
        fallback = re.sub(r"[^01]", "", match.group(1))
        self.assert_canonical(fallback, "index.html #bitstring fallback")

    def test_verify_html_canonical_bitstring_matches_exactly(self):
        match = re.search(r'CANONICAL_BITSTRING\s*=\s*"([01]+)"', self.verify_html)
        self.assertIsNotNone(match, "verify.html CANONICAL_BITSTRING not found")
        self.assert_canonical(match.group(1), "verify.html CANONICAL_BITSTRING")

    def test_network_site_count_labels_have_date_scope_state(self):
        labels = self.api["network_site_count_labels"]
        self.assertEqual([label["count"] for label in labels], [27, 31, 39])
        for label in labels:
            self.assertRegex(label["date"], r"^\d{4}-\d{2}-\d{2}$", label)
            self.assertTrue(label["scope"].strip(), label)
            self.assertTrue(label["state"].strip(), label)
        # 27 and 31 are historical; 39 is the current canonical registry.
        self.assertIn("historical", labels[0]["state"])
        self.assertIn("historical", labels[1]["state"])
        self.assertIn("current", labels[2]["state"])
        self.assertEqual(self.api["network_sites"], 39)
        self.assertEqual(self.api["counts"]["network_sites"], 39)
        self.assertEqual(self.manifest["site_count"], 39)
        self.assertEqual(len(self.manifest["sites"]), 39)


if __name__ == "__main__":
    unittest.main()
