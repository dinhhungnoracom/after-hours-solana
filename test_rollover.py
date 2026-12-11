import unittest
from datetime import datetime, timedelta, timezone
import server


def timestamp(text):
    return datetime.fromisoformat(text).replace(tzinfo=timezone.utc).timestamp()


def snapshot_at(text):
    now = timestamp(text)
    end = int(now // 3600 * 3600)
    def fake(url):
        index = next(i for i, pool in enumerate(server.POOLS) if pool['address'] in url)
        rows = [[end-i*3600, 0, 0, 0, 0, ((end//3600-i)*73+index*103)%1000+1] for i in range(1,201)]
        return {'data': {'attributes': {'ohlcv_list': rows}}}
    return server.collect(now, fake)


class RolloverTests(unittest.TestCase):
    def test_hour_and_midnight_windows(self):
        before = snapshot_at('2026-12-11T22:59:59')
        after = snapshot_at('2026-12-11T23:00:10')
        parse = lambda v: datetime.fromisoformat(v.replace('Z', '+00:00'))
        self.assertEqual(parse(after['hourly']['endUtc']) - parse(before['hourly']['endUtc']), timedelta(hours=1))
        self.assertEqual(after['daily']['pools'], before['daily']['pools'])
        before_midnight = snapshot_at('2026-12-11T23:59:59')
        after_midnight = snapshot_at('2026-12-12T00:00:10')
        self.assertEqual(parse(after_midnight['daily']['endUtc']) - parse(before_midnight['daily']['endUtc']), timedelta(days=1))
        for mode in ('hourly', 'daily'):
            self.assertEqual(len(after_midnight[mode]['pools']), 10)
            self.assertTrue(all(len(p['hours']) == 168 for p in after_midnight[mode]['pools']))

    def test_refresh_when_collection_crosses_boundary(self):
        snapshot = snapshot_at('2026-12-12T00:00:10')
        end = timestamp('2026-12-12T00:00:00')
        for offset, delay in [(10, 80), (90, 3600), (3590, 100), (3700, 1)]:
            self.assertEqual(server.next_refresh_delay(end + offset, snapshot, False), delay)
        self.assertEqual(server.next_refresh_delay(end + 3700, snapshot, True), 300)

    def test_incomplete_data_is_rejected(self):
        def empty(_): return {'data': {'attributes': {'ohlcv_list': []}}}
        with self.assertRaises(ValueError):
            server.collect(timestamp('2026-12-12T00:00:10'), empty)


if __name__ == '__main__':
    unittest.main()
