"""Prepare GitHub Pages files and maintain the archived market data in a separate branch."""
import argparse
import hashlib
import json
import shutil
import sys
from pathlib import Path
from urllib.error import HTTPError
from server import ROOT, collect, snapshot_bytes

SITE_FILES = ('index.html', 'app.js', 'styles.css', 'data.json', 'locales.js',
              'evidence.mjs', 'evidence-copy.mjs')


def save_snapshot(market, snapshot):
    body = snapshot_bytes(snapshot)
    snapshot_id = hashlib.sha256(body).hexdigest()
    archives = market / 'snapshots'
    archives.mkdir(parents=True, exist_ok=True)
    target = archives / (snapshot_id + '.json')
    if not target.exists():
        target.write_bytes(body)
    return snapshot_id


def build_site(output, market):
    output.mkdir(parents=True, exist_ok=True)
    for filename in SITE_FILES:
        shutil.copy2(ROOT / filename, output)
    shutil.copytree(ROOT / 'assets', output / 'assets', dirs_exist_ok=True)
    if market.is_dir():
        shutil.copytree(market, output / 'market-data', dirs_exist_ok=True)
    html = output / 'index.html'
    html.write_text(html.read_text().replace(
        '<head>', '<head>\n    <meta name="market-data" content="./market-data">', 1))
    (output / '.nojekyll').touch()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--market', type=Path, required=True)
    commands = parser.add_subparsers(dest='command', required=True)
    commands.add_parser('refresh')
    seed = commands.add_parser('seed')
    seed.add_argument('snapshot', type=Path)
    build = commands.add_parser('build')
    build.add_argument('output', type=Path)
    args = parser.parse_args()

    market = args.market
    if args.command == 'build':
        build_site(args.output, market)
        return

    market.mkdir(parents=True, exist_ok=True)
    latest = market / 'latest.json'
    try:
        snapshot = collect() if args.command == 'refresh' else json.loads(args.snapshot.read_text())
        snapshot_id = save_snapshot(market, snapshot)
        manifest = {'snapshotId': snapshot_id, 'error': False}
        print('Snapshot:', snapshot_id, snapshot['updatedAt'])
    except Exception as exc:
        if args.command == 'seed':
            raise
        reason = f'HTTP {exc.code}' if isinstance(exc, HTTPError) else type(exc).__name__
        print('Refresh failed. Keeping the last verified snapshot.', reason, file=sys.stderr)
        previous = json.loads(latest.read_text()) if latest.exists() else {}
        manifest = {'snapshotId': previous.get('snapshotId'), 'error': True}

    staged = latest.with_suffix('.tmp')
    staged.write_text(json.dumps(manifest, separators=(',', ':')) + '\n')
    staged.replace(latest)


if __name__ == '__main__':
    main()
