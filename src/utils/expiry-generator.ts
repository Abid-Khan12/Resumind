const UNIT_IN_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
  w: 7 * 24 * 60 * 60 * 1000,
};

export function generateExpiryTime(time: string): number {
  const match = /^(\d+)([smhdw])$/.exec(time);

  if (!match) {
    throw new Error(
      "Invalid time format. Use formats like 30s, 30m, 1h, 7d, 1w",
    );
  }

  const unit = match[2] as keyof typeof UNIT_IN_MS;

  return Number(match[1]) * UNIT_IN_MS[unit];
}
