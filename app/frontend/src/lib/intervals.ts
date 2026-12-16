export type ChartIntervalId = "5" | "15" | "60" | "240" | "1D" | "1W";

export type ChartInterval = {
  id: ChartIntervalId;
  label: string;
  minutes: number;
  points: number;
};

export const CHART_INTERVALS: ChartInterval[] = [
  { id: "5", label: "5m", minutes: 5, points: 180 },
  { id: "15", label: "15m", minutes: 15, points: 180 },
  { id: "60", label: "1H", minutes: 60, points: 180 },
  { id: "240", label: "4H", minutes: 240, points: 180 },
  { id: "1D", label: "1D", minutes: 1440, points: 180 },
  { id: "1W", label: "1W", minutes: 10080, points: 120 },
];

export function intervalById(id: ChartIntervalId): ChartInterval {
  const found = CHART_INTERVALS.find((interval) => interval.id === id);
  if (!found) {
    throw new Error(`Unknown chart interval: ${id}`);
  }
  return found;
}
