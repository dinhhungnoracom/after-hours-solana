#!/usr/bin/env python3
"""Local-only analytics server. Fetch one coherent 10-pool snapshot at a time."""
import gzip, hashlib, json, os, re, threading, time, urllib.request, urllib.parse
from urllib.error import HTTPError
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
POOLS = json.loads((ROOT / 'data.json').read_text())['pools']
LOCK = threading.Lock()
state = {'snapshot': None, 'error': None, 'updating': True}
CACHE = ROOT / '.live-cache.json'
ARCHIVE = ROOT / '.snapshots'
ENV_FILE = ROOT / '.env'
config = {}
if ENV_FILE.exists():
    for line in ENV_FILE.read_text().splitlines():
        if '=' in line and not line.lstrip().startswith('#'):
            k, v = line.split('=', 1)
            config[k.strip()] = v.strip().strip('\"').strip("'")
API_KEY = os.environ.get('COINGECKO_API_KEY') or config.get('COINGECKO_API_KEY', '')
API_TIER = (os.environ.get('COINGECKO_API_TIER') or config.get('COINGECKO_API_TIER', 'pro')).lower()


def utc(ts):
    return datetime.fromtimestamp(ts, timezone.utc).isoformat().replace('+00:00', 'Z')

def snapshot_bytes(snapshot):
    return json.dumps(snapshot, sort_keys=True, separators=(',', ':'), allow_nan=False).encode()


def archive(snapshot):
    payload = snapshot_bytes(snapshot)
    snapshot_id = hashlib.sha256(payload).hexdigest()
    ARCHIVE.mkdir(exist_ok=True)
    path = ARCHIVE / (snapshot_id + '.json.gz')
    if not path.exists():
        temp = path.with_suffix('.tmp')
        temp.write_bytes(gzip.compress(payload))
        os.replace(temp, path)
    return snapshot_id

def fetch_candles(url):
    headers = {'Accept': 'application/json;version=20230203', 'User-Agent': 'AfterHours/1.0'}
    if API_KEY:
        headers['x-cg-demo-api-key' if API_TIER == 'demo' else 'x-cg-pro-api-key'] = API_KEY
    request = urllib.request.Request(url, headers=headers)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=20) as response:
                return json.load(response)
        except HTTPError as error:
            if error.code != 429 or attempt == 2:
                raise
            retry_after = error.headers.get('Retry-After', '')
            delay = int(retry_after) if retry_after.isdecimal() else 60
            if delay > 120:
                raise
            time.sleep(max(5, delay))

def collect(now=None, fetch=None):
    now = time.time() if now is None else now
    end = int(now // 3600 * 3600)
    day_end = int(now // 86400 * 86400)
    first = day_end - 168 * 3600
    hourly_start = end - 168 * 3600
    out_hour, out_day = [], []
    for index, pool in enumerate(POOLS):
        if index and fetch is None:
            time.sleep(1 if API_KEY else 14)
        query = urllib.parse.urlencode({'aggregate': 1, 'limit': 200, 'before_timestamp': end, 'currency': 'usd', 'include_empty_intervals': 'true'})
        base = ('https://api.coingecko.com/api/v3/onchain' if API_TIER == 'demo' else 'https://pro-api.coingecko.com/api/v3/onchain') if API_KEY else 'https://api.geckoterminal.com/api/v2'
        url = base + '/networks/solana/pools/' + pool['address'] + '/ohlcv/hour?' + query
        payload = (fetch or fetch_candles)(url)
        candles = payload['data']['attributes']['ohlcv_list']
        values = {}
        for candle in candles:
            ts, volume = candle[0], candle[5]
            if isinstance(ts, int) and isinstance(volume, (int,float)) and volume >= 0:
                values[ts] = volume
        def window(start):
            times = range(start, start + 168 * 3600, 3600)
            if any(t not in values for t in times):
                raise ValueError('Incomplete hourly candles for ' + pool['name'] + ' (' + pool['address'] + ')')
            return [values[t] for t in times]
        base = {k:pool[k] for k in ('name','dex','address')}
        out_hour.append({**base,'hours':window(hourly_start)})
        out_day.append({**base,'hours':window(first)})
    return {'updatedAt':utc(time.time()), 'hourly':{'startUtc':utc(hourly_start),'endUtc':utc(end),'pools':out_hour}, 'daily':{'startUtc':utc(first),'endUtc':utc(day_end),'pools':out_day}}

def refresh():
    with LOCK: state['updating'] = True
    try:
        snapshot = collect()
        snapshot_id = archive(snapshot)
        temp = CACHE.with_suffix('.tmp')
        temp.write_text(json.dumps(snapshot, separators=(',',':')))
        os.replace(temp, CACHE)
        with LOCK: state.update(snapshot=snapshot, snapshotId=snapshot_id, error=None, updating=False)
    except Exception as exc:
        with LOCK: state.update(error=str(exc), updating=False)

def next_refresh_delay(now, snapshot, failed):
    if failed or not snapshot:
        return 300
    # Anchor the next refresh to the window actually collected. A collection
    # started before an hour boundary can finish after it.
    end = datetime.fromisoformat(snapshot['hourly']['endUtc'].replace('Z', '+00:00')).timestamp()
    if now < end + 90:
        return max(1, end + 90 - now)
    return max(1, end + 3600 + 90 - now)

def worker():
    while True:
        refresh()
        now = time.time()
        with LOCK:
            delay = next_refresh_delay(now, state['snapshot'], state['error'] is not None)
        time.sleep(delay)

class Handler(SimpleHTTPRequestHandler):
    def send_json(self, body, cache_control='no-store'):
        self.send_response(200)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Cache-Control', cache_control)
        self.end_headers()
        self.wfile.write(body)

    def list_directory(self, path):
        self.send_error(404)
        return None

    def do_GET(self):
        path = urllib.parse.unquote(urllib.parse.urlsplit(self.path).path)
        if path == '/api/snapshot':
            with LOCK: body = json.dumps(state).encode()
            self.send_json(body)
            return
        archived = re.fullmatch(r'/api/snapshots/([a-f0-9]{64})', path)
        if archived:
            try:
                body = gzip.decompress((ARCHIVE / (archived[1] + '.json.gz')).read_bytes())
            except OSError:
                self.send_error(404)
                return
            self.send_json(body, 'private, max-age=86400, immutable')
        elif any(part.startswith('.') or part.endswith('.py') for part in path.split('/') if part):
            self.send_error(404)
        else: super().do_GET()

    def do_HEAD(self):
        path = urllib.parse.unquote(urllib.parse.urlsplit(self.path).path)
        if any(part.startswith('.') or part.endswith('.py') for part in path.split('/') if part):
            self.send_error(404)
        else: super().do_HEAD()

if __name__ == '__main__':
    if CACHE.exists():
        try:
            snapshot = json.loads(CACHE.read_text())
            state.update(snapshot=snapshot, snapshotId=archive(snapshot))
        except (OSError, ValueError): pass
    threading.Thread(target=worker, daemon=True).start()
    print('After Hours: http://127.0.0.1:8766/', flush=True)
    ThreadingHTTPServer(('127.0.0.1',8766), Handler).serve_forever()
