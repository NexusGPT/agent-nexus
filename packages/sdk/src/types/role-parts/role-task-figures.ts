/**
 * What a Role's tasks take and bring in, and what they add up to.
 *
 * `null` is "not stated, or cannot be worked out" on every number here, and never
 * `0`. Money is in the organization's one currency.
 */

/** The rhythm a task happens at. `ONCE` is a one-off, on the task's own time only. */
export type RoleTaskPeriod = "HOUR" | "DAY" | "WEEK" | "MONTH" | "YEAR" | "ONCE";

/** How long one run takes and how often it happens. */
export interface RoleTaskTime {
  /** Minutes one run takes by hand. */
  minutesByHand: number | null;
  /** Minutes with the system. `null` is the same as by hand. Never more than by hand. */
  minutesWithSystem: number | null;
  /** How many times every `per`. Stated with it, or neither. */
  times: number | null;
  per: RoleTaskPeriod | null;
}

/** Some people doing the task: one line of this Role's Scope, with their own time. */
export interface RoleTaskPeopleLine extends Omit<RoleTaskTime, "per"> {
  /** A line of THIS Role's Scope, from `listScopeLines()`. Its rate prices the time. */
  scopeLineId: string;
  /** How many of them. `null` is counted as one. */
  people: number | null;
  per: RoleTaskPeriod | null;
}

/** {@link RoleTaskPeopleLine} as a caller SENDS it: a line of people recurs. */
export interface RoleTaskPeopleLineInput extends Omit<RoleTaskPeopleLine, "per"> {
  per: Exclude<RoleTaskPeriod, "ONCE"> | null;
}

/** A tool the task uses: the share, in %, of one Scope line's cost. */
export interface RoleTaskToolLine {
  scopeLineId: string;
  /** 0 to 100. */
  sharePercent: number;
}

/** "X % of runs bring Y each". */
export interface RoleTaskRevenueLine {
  /** 0 to 100. */
  runsPercent: number;
  amount: number;
}

/** Where a Role's coverage comes from. `TASKS` once one of its tasks is timed. */
export type RoleCoverageSource = "TASKS" | "WORKLOAD";

/**
 * - `AUTOMATED`: less time with the system than by hand, and a system of the task
 *   is live on this Role.
 * - `PROPOSED`: less time with the system, and none is live yet.
 * - `PEOPLE`: no saving is stated.
 */
export type RoleTaskState = "AUTOMATED" | "PROPOSED" | "PEOPLE";

/** The money figures of a task, by the name of their field. */
export type RoleTaskMoneyFigure =
  | "costSaved"
  | "costProposed"
  | "revenue"
  | "peopleCost"
  | "toolCost";

/** One system a task is assigned to, and what it is on this Role. */
export interface RoleTaskSystem {
  resourceType: string;
  resourceId: string;
  /** `null` when this Role does not hold it. Then it makes no saving count. */
  roleResourceId: string | null;
  lifecycle: "BUILDING" | "LIVE" | "RETIRED" | null;
}

/** One task, worked out over a year. */
export interface RoleTaskFigures {
  taskId: string;
  state: RoleTaskState;
  /** Whether it states minutes by hand AND a rhythm. An untimed task has no hours. */
  timed: boolean;
  runsPerYear: number | null;
  /** Minutes a run, averaged over the runs when several people do it. */
  minutesByHand: number | null;
  minutesWithSystem: number | null;
  /** Minutes a run today: with the system only when the task is automated. */
  minutesNow: number | null;
  hoursBefore: number | null;
  hoursNow: number | null;
  /** 0 unless the task is automated. */
  hoursSaved: number | null;
  /** What it would save. 0 unless the task is proposed. */
  hoursProposed: number | null;
  /**
   * What an hour of it costs. `null` when somebody who spends hours on it has no known
   * rate: never a default.
   */
  hourlyRate: number | null;
  /** The people named on the task, or the median over the Role's people. */
  rateSource: "PEOPLE_LINES" | "MEDIAN" | null;
  costSaved: number | null;
  costProposed: number | null;
  /** Saved and proposed hours no rate prices, so no money here covers them. */
  unpricedHours: number | null;
  revenue: number | null;
  /** What its people cost a year, at today's times. */
  peopleCost: number | null;
  toolCost: number | null;
  /**
   * The money figures above that leave a stated part out, because its price is
   * unknown. A number named here is a floor; a `null` named here is wholly unknown.
   */
  incomplete: readonly RoleTaskMoneyFigure[];
  systems: readonly RoleTaskSystem[];
}

/** Every task of a Role added up. */
export interface RoleTasksTotals {
  tasks: number;
  timed: number;
  automated: number;
  proposed: number;
  people: number;
  runsPerYear: number | null;
  hoursBefore: number | null;
  hoursNow: number | null;
  hoursSaved: number | null;
  hoursProposed: number | null;
  /** `hoursSaved / hoursBefore`, 0 to 1. */
  automatedShare: number | null;
  costSaved: number | null;
  costProposed: number | null;
  /** `costSaved` over the hours it prices. */
  savedHourlyRate: number | null;
  unpricedHours: number | null;
  revenue: number | null;
  /** `costSaved + revenue`. Proposals are outside it. */
  cumulativeImpact: number | null;
  cumulativeImpactWithProposals: number | null;
  peopleCost: number | null;
  toolCost: number | null;
  /** The money totals that leave a stated part of some task out. */
  incomplete: readonly (
    | RoleTaskMoneyFigure
    | "cumulativeImpact"
    | "cumulativeImpactWithProposals"
  )[];
}

/** One line of the Role's Scope, priced. */
export interface PricedRoleScopeLine {
  scopeLineId: string;
  yearlyCost: number | null;
  yearlyHours: number | null;
  hourlyRate: number | null;
}

/** A Role's tasks: each worked out, their totals, and what priced them. */
export interface RoleTasksFigures {
  /** ISO 4217. `null` when the organization stated none, and then no money is given. */
  currency: string | null;
  tasks: readonly RoleTaskFigures[];
  totals: RoleTasksTotals;
  scopeRates: {
    lines: readonly PricedRoleScopeLine[];
    /** The median hourly rate over the people the Scope pays. */
    medianRate: number | null;
  };
}
