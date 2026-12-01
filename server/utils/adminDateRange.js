/**
 * Parse standardized admin analytics time range parameters.
 * Supports: 7d, 30d, 90d, 12m, custom (startDate & endDate)
 */
export const parseDateRange = (query = {}) => {
  const { range = '30d', startDate, endDate } = query;
  const now = new Date();
  let end = new Date(now);
  let start = new Date(now);
  let days = 30;

  if (range === 'custom' && startDate && endDate) {
    const parsedStart = new Date(startDate);
    const parsedEnd = new Date(endDate);
    if (!Number.isNaN(parsedStart.getTime()) && !Number.isNaN(parsedEnd.getTime())) {
      start = parsedStart;
      end = new Date(parsedEnd);
      end.setHours(23, 59, 59, 999);
      days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
    }
  } else if (range === '7d') {
    days = 7;
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  } else if (range === '90d') {
    days = 90;
    start.setDate(start.getDate() - 89);
    start.setHours(0, 0, 0, 0);
  } else if (range === '12m') {
    days = 365;
    start.setFullYear(start.getFullYear() - 1);
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  } else {
    days = 30;
    start.setDate(start.getDate() - 29);
    start.setHours(0, 0, 0, 0);
  }

  const durationMs = end.getTime() - start.getTime();
  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - durationMs);

  const useMonthlyBuckets = range === '12m' || days > 120;

  return {
    range,
    start,
    end,
    prevStart,
    prevEnd,
    days,
    useMonthlyBuckets,
    dateFormat: useMonthlyBuckets ? '%Y-%m' : '%Y-%m-%d'
  };
};

/**
 * Compute percentage change only when historical baseline exists (> 0)
 */
export const computePeriodComparison = (currentCount, previousCount) => {
  if (typeof previousCount !== 'number' || previousCount <= 0) {
    return {
      current: currentCount,
      previous: previousCount || 0,
      growthPercent: null,
      hasHistoricalBaseline: false
    };
  }
  const growth = Number((((currentCount - previousCount) / previousCount) * 100).toFixed(1));
  return {
    current: currentCount,
    previous: previousCount,
    growthPercent: growth,
    hasHistoricalBaseline: true
  };
};

/**
 * Generate continuous date bucket labels between start and end so charts have no missing gaps
 */
export const buildDateBuckets = (start, end, useMonthlyBuckets = false) => {
  const buckets = [];
  const cursor = new Date(start);

  if (useMonthlyBuckets) {
    cursor.setDate(1);
    while (cursor <= end) {
      const key = `${cursor.getUTCFullYear()}-${String(cursor.getUTCMonth() + 1).padStart(2, '0')}`;
      buckets.push(key);
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }
  } else {
    cursor.setUTCHours(0, 0, 0, 0);
    const endDay = new Date(end);
    endDay.setUTCHours(23, 59, 59, 999);
    while (cursor <= endDay && buckets.length < 370) {
      const key = cursor.toISOString().slice(0, 10);
      buckets.push(key);
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
  }

  return buckets;
};
