"""Regression tests using only synthetic GitHub metadata."""
import unittest
from unittest.mock import patch
from xml.etree import ElementTree

import update_skill_downloads as stats


def files(counts):
    return [dict(id=i, name=f"skill-{i}.zip", state="uploaded", download_count=n)
            for i, n in enumerate(counts)]


class DownloadTests(unittest.TestCase):
    def test_full_release_then_same_snapshot(self):
        assets = files([1] * 28)
        totals, state = stats.filter_release(assets, {})
        self.assertEqual(sum(totals.values()), 0)
        self.assertEqual(stats.filter_release(assets[::-1], state), (totals, state))

    def test_keep_extra_downloads_and_remove_later_sweep(self):
        totals, state = stats.filter_release(files([1] * 27 + [4]), {})
        self.assertEqual(sum(totals.values()), 3)
        totals, _ = stats.filter_release(files([2] * 27 + [6]), state)
        self.assertEqual(sum(totals.values()), 4)

    def test_downloads_accumulated_across_checks_are_kept(self):
        _, state = stats.filter_release(files([1] * 27 + [0]), {})
        totals, _ = stats.filter_release(files([1] * 28), state)
        self.assertEqual(sum(totals.values()), 28)

    def test_small_release_and_manual_tests(self):
        self.assertEqual(sum(stats.filter_release(files([5, 9]), {})[0].values()), 14)
        with patch.dict(stats.EXTRA_TESTS, {0: 1}):
            self.assertEqual(sum(stats.filter_release(files([5, 9]), {})[0].values()), 13)

    def test_replaced_file_starts_fresh(self):
        assets = files([1] * 28)
        _, state = stats.filter_release(assets, {})
        assets[0]["id"] = 999
        totals, _ = stats.filter_release(assets, state)
        self.assertEqual(sum(totals.values()), 1)

    def test_only_uploaded_zip_and_markdown(self):
        assets = files([1, 3, 4, 5])
        assets[1]["name"] = "bundle.md"
        assets[2]["name"] = "readme.txt"
        assets[3]["state"] = "starter"
        totals, _ = stats.filter_release(assets, {})
        self.assertEqual(sum(totals.values()), 4)

    def test_badge_is_accessible_svg(self):
        for key in ("agents", "pmo"):
            svg = ElementTree.fromstring(stats.badge(key, 1234))
            self.assertIn("1,234 filtered downloads", svg.attrib["aria-label"])
