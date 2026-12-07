export interface DatedDeadline {
  startDate?: string | null;
  endDate?: string | null;
}
export declare function deadlineLastDay(deadline: DatedDeadline | null | undefined): string | null;
export declare function isDeadlinePast(deadline: DatedDeadline | null | undefined, today: string): boolean;
