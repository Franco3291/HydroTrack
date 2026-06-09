export type HydrationEntry = {
  id: string;
  timestamp: number;
  amount: number;
};

export type IntervalBucket = {
  label: string;
  count: number;
};

export type WeeklyPoint = {
  label: string;
  value: number;
  achieved: boolean;
};
