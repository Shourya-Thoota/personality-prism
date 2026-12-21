const clampPercentage = (value) => Math.max(0, Math.min(100, Number(value) || 0));

const resultDate = (row) => row?.completed_at || row?.created_date || '';

const resultTimestamp = (row) => {
  const timestamp = new Date(resultDate(row)).getTime();
  return Number.isFinite(timestamp) ? timestamp : Number.MAX_SAFE_INTEGER;
};

const readableDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Unknown'
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' });
};

export function buildTrendSeries(records, scoreAccessor, maximumSeries = 5) {
  const rows = Array.isArray(records) ? [...records].sort((a, b) => resultTimestamp(a) - resultTimestamp(b)) : [];
  const keys = [...new Set(rows.flatMap((row) => Object.keys(scoreAccessor(row) || {})))].slice(0, maximumSeries);
  const data = rows.map((row, index) => ({
    attempt: `#${index + 1}`,
    date: readableDate(resultDate(row)),
    ...Object.fromEntries(keys.map((key) => [key, clampPercentage(scoreAccessor(row)?.[key])])),
  }));
  const deltas = keys.map((key) => ({
    key,
    change: data.length > 1 ? Math.round(data.at(-1)[key] - data[0][key]) : 0,
    current: data.at(-1)?.[key] ?? 0,
  }));
  return { data, keys, deltas };
}

export function calculateGoalCompletion(goals) {
  if (!Array.isArray(goals) || goals.length === 0) return 0;
  return Math.round(goals.reduce((sum, goal) => sum + clampPercentage(goal?.progress), 0) / goals.length);
}
