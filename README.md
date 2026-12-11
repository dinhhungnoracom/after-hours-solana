# After Hours

After Hours helps Solana market analysts test how much a handful of high-volume hours affect pool rankings. Choose a window, remove up to 24 hours per pool, then see which rankings change and which hours account for the change.

[Open the demo](https://dinhhungnoracom.github.io/after-hours-solana/) · [Replay December 3–9, 2026](https://dinhhungnoracom.github.io/after-hours-solana/?mode=history&hours=8)

[Watch the 2:40 demo on YouTube](https://youtu.be/CE8UT13njIk) · [Read the build-in-public thread on X](https://x.com/bosua_handmade/status/2131359407158014174)

The video walks through the historical replay, automatic findings, rolling and daily windows, snapshot sharing and restoration, and CSV export.

In the December 3–9 UTC sample, cbBTC/SOL falls from **#3 to #6** and WBTC/SOL rises from **#5 to #3** after their eight highest-volume hours are excluded. Both pools use SOL as the quote asset and trade on Meteora. Five of the 45 pool pairs reverse order in this sample. Current windows can produce a different result.

## Screenshots

![The historical Meteora comparison at eight excluded hours](docs/screenshots/meteora-comparison.jpg)

![Computed findings, pool rankings and excluded hours](docs/screenshots/findings-and-ranks.jpg)

## Try it locally

Requires Python 3.9 or newer. There are no package dependencies.

```sh
git clone https://github.com/dinhhungnoracom/after-hours-solana.git
cd after-hours-solana
python3 server.py
```

Open [localhost:8766](http://127.0.0.1:8766/). The bundled historical replay works without a key. For higher rate limits, copy `.env.example` to `.env` and enter your CoinGecko key. Run the collector regression tests with `python3 -m unittest -v test_rollover.py`.

## How CoinGecko API is used

After Hours collects [hourly onchain pool OHLCV](https://docs.coingecko.com/reference/pool-ohlcv-contract-address) from CoinGecko API. Without an API key it uses the [public GeckoTerminal API](https://api.geckoterminal.com/docs/index.html). The collector reads the USD volume field and validates all 168 completed hourly candles across each of the ten pools before publishing. The dashboard calculates rankings, volume concentration and findings from those candles.

The public site uses GitHub Pages. A scheduled workflow checks for new data each hour and updates the daily window after UTC midnight. GitHub Actions may start late, and the dashboard shows the last successful update and flags failed or stale refreshes. The immutable data used by shared links is stored on the `snapshots` branch and carried forward on every deployment. The browser receives the market data and never needs a CoinGecko key.

## How Solana is used

The sample consists of ten Solana mainnet DEX pools identified by their onchain pool addresses. The app compares transactions as indexed into hourly USD volume candles for pools on Meteora, Raydium, Orca and Manifest. Each of the two featured pools links to its live GeckoTerminal listing. The dashboard reads market data without a wallet.

## Method

The December 10 selection started from the first five pages of GeckoTerminal's default Solana pool listing. After deduplicating and excluding pools created after the window started or reporting zero 24-hour volume, 29 qualified. The sample takes the 10 pools closest to $1 million in 24-hour volume by absolute log distance. This selection favors pools surfaced by the default listing. The same ten addresses remain in the rolling and daily modes for comparison.

Remove the highest-volume UTC hours independently for each pool. Earlier hours win ties at the cutoff. Rank by remaining USD volume, using the pool address to break ties. A pair reversal requires opposite orders before and after removing hours. Equal volumes do not count as reversals. The end of the window is exclusive. This sample measures volume recorded by the data provider. It cannot establish the number of unique traders or the cause of volume spikes.

**Copy snapshot link** preserves the exact dataset, selected hours, inspected pool and language. **Export CSV** downloads 1,680 observations with UTC timestamps, pool addresses, raw USD volumes, exclusion flags, and original and adjusted ranks.

## Data and credits

Data by [CoinGecko API](https://www.coingecko.com/en/api) and [GeckoTerminal](https://www.geckoterminal.com/). Token logos are from CoinGecko token metadata. Built for Long Tail Analytics, Data & Media by [dinhhungnoracom](https://github.com/dinhhungnoracom) / [@bosua_handmade](https://x.com/bosua_handmade).
