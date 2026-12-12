import unittest

from event_tabs import check_single_setting, parse_event_tab_gids, quote_sheet_name, titles_for_gids


class EventTabsTest(unittest.TestCase):
    def test_parses_gids_in_order(self):
        self.assertEqual(parse_event_tab_gids("2026:0, 2027:55"), [0, 55])

    def test_blank_means_not_configured(self):
        self.assertEqual(parse_event_tab_gids(""), [])

    def test_mistyped_value_raises(self):
        for bad in ("2027;55", "2027:", "2026:0,2027:0"):
            with self.assertRaises(ValueError, msg=bad):
                parse_event_tab_gids(bad)

    def test_titles_follow_the_gid_after_a_rename(self):
        sheets = [(0, "Events"), (55, "Renomeada")]
        self.assertEqual(titles_for_gids(sheets, [0, 55]), ["Events", "Renomeada"])

    def test_missing_tab_raises(self):
        with self.assertRaises(ValueError):
            titles_for_gids([(0, "Events")], [9])

    def test_quotes_names_with_spaces_and_apostrophes(self):
        self.assertEqual(quote_sheet_name("Events 2027"), "'Events 2027'")
        self.assertEqual(quote_sheet_name("D'Ano"), "'D''Ano'")

    def test_two_events_tabs_rows_raise(self):
        check_single_setting([["key", "value"], ["events_tabs", "2026:0"], ["dry_run", "FALSE"], []])
        with self.assertRaises(ValueError):
            check_single_setting([["key", "value"], ["events_tabs", "2026:0"], [" events_tabs ", "2028:9"]])


if __name__ == "__main__":
    unittest.main()
