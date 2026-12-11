const HOUR = 3_600_000;

export function concentration(pool, count) {
  if (!pool.total) return 0;
  return 100 * pool.order.slice(0, count).reduce((sum, hour) => sum + hour.volume, 0) / pool.total;
}

export function findings(rows, baseline, count) {
  const moved = rows.map((row, index) => ({
    ...row, rank: index + 1, change: baseline.get(row.pool.address) - index - 1,
    share: concentration(row.pool, count),
  }));
  let reversals = 0;
  for (let i = 0; i < moved.length; i++) {
    for (let j = i + 1; j < moved.length; j++) {
      if (moved[i].amount > moved[j].amount && moved[i].pool.total < moved[j].pool.total) reversals++;
    }
  }
  const largest = (score) => {
    const best = Math.max(0, ...moved.map(score));
    return best ? moved.filter(row => score(row) === best) : [];
  };
  return {
    moved,
    reversals,
    gains: largest(row => row.change),
    declines: largest(row => -row.change),
    concentrations: largest(row => row.share),
  };
}

export function evidenceCsv(data, rows, baseline, count, snapshotId) {
  const quote = (value) => '"' + String(value).replaceAll('"', '""') + '"';
  const csv = [[
    "network", "source", "snapshot_id", "window_start_utc", "window_end_utc_exclusive",
    "pool_address", "pool_name", "dex", "hour_utc", "volume_usd", "hours_removed_per_pool",
    "excluded", "original_rank", "adjusted_rank", "rule",
  ]];
  rows.forEach(({ pool }, index) => {
    pool.hours.forEach((volume, hour) => {
      csv.push([
        "solana", "CoinGecko API / GeckoTerminal", snapshotId, data.startUtc, data.endUtc,
        pool.address, pool.name, pool.dex, new Date(Date.parse(data.startUtc) + hour * HOUR).toISOString(),
        volume, count, pool.removedAt.get(hour) < count ? 1 : 0, baseline.get(pool.address), index + 1,
        "Remove highest USD volume hours per pool; earlier UTC hour wins cutoff ties",
      ]);
    });
  });
  return csv.map(row => row.map(quote).join(",")).join("\r\n") + "\r\n";
}
