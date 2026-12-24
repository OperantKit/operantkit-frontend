// Which part of a session-visualizer snapshot the live pages show.
//
// A record can hold more than the session: a habituation phase before it, a
// post-session phase after it. The server reports the session's events in the
// `schedule_*` fields. Servers without those fields report the whole record
// only, and the pages then show the whole record.

export type PhaseCounts = {
  label: string;
  start_time: number;
  end_time: number | null;
  ended_by: string | null;
  responses: number;
  reinforcers: number;
};

export type Snapshot = {
  wall_clock: number;
  last_event_time: number | null;
  response_times: number[];
  reinforcement_times: number[];
  state: string;
  sink_stats: { emitted: number; enqueued: number; dropped: number };
  fits?: Record<string, { name: string; value: unknown | null; error: string | null }> | null;
  schedule_response_times?: number[];
  schedule_reinforcement_times?: number[];
  schedule_start_time?: number | null;
  phase?: string | null;
  phases?: PhaseCounts[];
};

export type SessionView = {
  /** Seconds from the start of the session, or from the origin of the record if the start was not seen. */
  responseTimes: number[];
  reinforcementTimes: number[];
  /** Length of the session so far, in seconds. */
  elapsed: number;
  /** Label of the open phase. */
  phase: string | null;
};

const EMPTY: SessionView = { responseTimes: [], reinforcementTimes: [], elapsed: 0, phase: null };

export function sessionView(snapshot: Snapshot | null): SessionView {
  if (snapshot === null) return EMPTY;
  const responses = snapshot.schedule_response_times;
  const reinforcers = snapshot.schedule_reinforcement_times;
  if (responses === undefined || reinforcers === undefined) {
    return {
      responseTimes: snapshot.response_times,
      reinforcementTimes: snapshot.reinforcement_times,
      elapsed: snapshot.last_event_time ?? 0,
      phase: null,
    };
  }
  const phase = snapshot.phase ?? null;
  const start = snapshot.schedule_start_time ?? null;
  // Phases were entered but no session has started.
  if (start === null && responses.length + reinforcers.length === 0) return { ...EMPTY, phase };

  const origin = start ?? 0;
  const lastEvent = Math.max(origin, responses.at(-1) ?? origin, reinforcers.at(-1) ?? origin);
  return {
    responseTimes: responses.map((t) => t - origin),
    reinforcementTimes: reinforcers.map((t) => t - origin),
    elapsed: sessionEnd(snapshot, origin, lastEvent) - origin,
    phase,
  };
}

// The server does not report when the schedule stopped. While it is in effect
// the session reaches the last event of the record. After it stopped, that
// event may belong to a later phase, so take the end of the phase that held
// the session.
function sessionEnd(snapshot: Snapshot, start: number, lastEvent: number): number {
  const latest = Math.max(lastEvent, snapshot.last_event_time ?? lastEvent);
  if (snapshot.state !== "FINISHED" && snapshot.state !== "IDLE") return latest;
  const ends = (snapshot.phases ?? []).flatMap((p) =>
    p.start_time <= start && p.end_time !== null && p.end_time > start && p.end_time >= lastEvent
      ? [p.end_time]
      : [],
  );
  return Math.min(latest, ...ends);
}
