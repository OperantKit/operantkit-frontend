import { test, expect, type Page } from '@playwright/test';
import { sessionView, type Snapshot } from '../lib/sessionView';

// A generated record: 12 responses in a 60-s habituation phase, then FR 5 from
// 60 s to 111 s with 25 responses and 5 reinforcers, then 2 responses in a
// post-session phase that ends at 170 s.
const range = (n: number, first: number, step: number) => Array.from({ length: n }, (_, i) => first + i * step);
const habituation = range(12, 2.5, 5);
const session = [62, 72, 82, 92, 102].flatMap((t) => range(5, t, 2));
const reinforcers = [70, 80, 90, 100, 110];

const habituationPhase = { label: 'habituation', start_time: 0, end_time: 60, ended_by: 'experimenter', responses: 12, reinforcers: 0 };
const trainingPhase = { label: 'training', start_time: 60, end_time: 111, ended_by: 'reinforcers', responses: 25, reinforcers: 5 };
const postPhase = { label: 'post', start_time: 111, end_time: 170, ended_by: 'time', responses: 2, reinforcers: 0 };

// What a server without the schedule fields sends.
const wholeRecord: Snapshot = {
  wall_clock: 0,
  last_event_time: 170,
  response_times: [...habituation, ...session, 130, 150],
  reinforcement_times: reinforcers,
  state: 'FINISHED',
  sink_stats: { emitted: 67, enqueued: 67, dropped: 0 },
};

const finished: Snapshot = {
  ...wholeRecord,
  schedule_response_times: session,
  schedule_reinforcement_times: reinforcers,
  schedule_start_time: 60,
  phase: null,
  phases: [habituationPhase, trainingPhase, postPhase],
};

const inHabituation: Snapshot = {
  ...wholeRecord,
  last_event_time: 27.5,
  response_times: habituation.slice(0, 6),
  reinforcement_times: [],
  state: 'IDLE',
  schedule_response_times: [],
  schedule_reinforcement_times: [],
  schedule_start_time: null,
  phase: 'habituation',
  phases: [{ ...habituationPhase, end_time: null, ended_by: null, responses: 6 }],
};

const inTraining: Snapshot = {
  ...wholeRecord,
  last_event_time: 90,
  response_times: [...habituation, ...session.slice(0, 15)],
  reinforcement_times: reinforcers.slice(0, 3),
  state: 'RUNNING',
  schedule_response_times: session.slice(0, 15),
  schedule_reinforcement_times: reinforcers.slice(0, 3),
  schedule_start_time: 60,
  phase: 'training',
  phases: [habituationPhase, { ...trainingPhase, end_time: null, ended_by: null, responses: 15, reinforcers: 3 }],
};

async function serve(page: Page, snapshot: Snapshot) {
  const headers = { 'Access-Control-Allow-Origin': '*' };
  await page.route('http://127.0.0.1:8765/**', (route) => {
    if (!route.request().url().endsWith('/events')) return route.fulfill({ status: 404, headers });
    return route.fulfill({
      headers: { ...headers, 'Content-Type': 'text/event-stream' },
      body: `event: snapshot\ndata: ${JSON.stringify(snapshot)}\n\n`,
    });
  });
}

const counter = (page: Page, label: string) => page.getByText(label, { exact: true }).locator('xpath=following-sibling::span');

test.describe('sessionView', () => {
  test('ends the session with the innermost phase that held it', () => {
    const outer = { ...trainingPhase, label: 'visit', start_time: 0, end_time: 170 };
    expect(sessionView({ ...finished, phases: [outer, ...finished.phases!] }).elapsed).toBe(51);
  });

  test('ends the session at the last event when no phase held it', () => {
    expect(sessionView({ ...finished, last_event_time: 111, phases: [] }).elapsed).toBe(51);
    // A phase that closed before the last response did not hold the session.
    expect(sessionView({ ...finished, last_event_time: 111, phases: [{ ...trainingPhase, end_time: 100 }] }).elapsed).toBe(51);
  });

  test('ignores closed phases while the schedule is in effect', () => {
    const closed = { ...trainingPhase, label: 'warm-up', end_time: 95 };
    expect(sessionView({ ...inTraining, last_event_time: 100, phases: [closed] }).elapsed).toBe(40);
    expect(sessionView({ ...inTraining, last_event_time: 100, state: 'REINFORCING', phases: [closed] }).elapsed).toBe(40);
  });

  test('keeps the times as recorded when the start was not seen', () => {
    const view = sessionView({ ...inTraining, schedule_start_time: null });
    expect(view.responseTimes[0]).toBe(62);
    expect(view.elapsed).toBe(90);
  });

  test('keeps reinforcers that came without any response', () => {
    const view = sessionView({ ...inTraining, schedule_response_times: [], schedule_start_time: null });
    expect(view.reinforcementTimes).toEqual([70, 80, 90]);
  });
});

test.describe('/session-live', () => {
  test('counts and draws the session without the phases around it', async ({ page }) => {
    await serve(page, finished);
    await page.goto('/session-live');
    await expect(page.getByText('responses: 25', { exact: true })).toBeVisible();
    await expect(page.getByText('reinforcers: 5', { exact: true })).toBeVisible();
    await expect(page.getByText(/^phase:/)).toHaveCount(0);
    // The time axis starts at the session, so no tick is above 60.
    const ticks = page.locator('.recharts-wrapper').first().locator('.recharts-cartesian-axis-tick-value');
    await expect(ticks.first()).toBeVisible();
    expect(Math.max(...(await ticks.allTextContents()).map(Number))).toBeLessThanOrEqual(60);
  });

  test('shows the phase and no responses during habituation', async ({ page }) => {
    await serve(page, inHabituation);
    await page.goto('/session-live');
    await expect(page.getByText('phase: habituation', { exact: true })).toBeVisible();
    await expect(page.getByText('responses: 0', { exact: true })).toBeVisible();
  });

  test('shows the whole record when the server has no schedule fields', async ({ page }) => {
    await serve(page, wholeRecord);
    await page.goto('/session-live');
    await expect(page.getByText('responses: 39', { exact: true })).toBeVisible();
    await expect(page.getByText('reinforcers: 5', { exact: true })).toBeVisible();
  });
});

test.describe('/cumulative-recorder', () => {
  test('counts, rate, and record cover the session only', async ({ page }) => {
    await serve(page, finished);
    await page.goto('/cumulative-recorder');
    await expect(counter(page, 'RESPONSES')).toHaveText('25');
    await expect(counter(page, 'REINFORCERS')).toHaveText('5');
    // 25 responses in the 51 s from 60 s to 111 s.
    await expect(counter(page, 'RATE /min')).toHaveText('29.4');
    await expect(page.getByText('0 – 120 s')).toBeVisible();
    await expect(page.locator('line[stroke="#b2400e"]')).toHaveCount(5);
  });

  test('the rate during the session is measured from its start', async ({ page }) => {
    await serve(page, inTraining);
    await page.goto('/cumulative-recorder');
    await expect(page.getByText('phase: training', { exact: true })).toBeVisible();
    await expect(counter(page, 'RATE /min')).toHaveText('30.0'); // 15 in 30 s
  });

  test('shows the phase and no responses during habituation', async ({ page }) => {
    await serve(page, inHabituation);
    await page.goto('/cumulative-recorder');
    await expect(page.getByText('phase: habituation', { exact: true })).toBeVisible();
    await expect(counter(page, 'RESPONSES')).toHaveText('0');
    await expect(counter(page, 'RATE /min')).toHaveText('0.0');
  });

  test('shows the whole record when the server has no schedule fields', async ({ page }) => {
    await serve(page, wholeRecord);
    await page.goto('/cumulative-recorder');
    await expect(counter(page, 'RESPONSES')).toHaveText('39');
    await expect(counter(page, 'RATE /min')).toHaveText('13.8'); // 39 in 170 s
    await expect(page.getByText('0 – 300 s')).toBeVisible();
  });
});
