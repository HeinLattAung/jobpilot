'use client';

import type { WeeklyCount } from '@jobpilot/shared';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const TICK = { fill: 'var(--muted-foreground)', fontSize: 12 };

/** "2026-12-14" → "14 Dec". Read as UTC, so the day never shifts with the time zone. */
function formatWeek(weekStart: string): string {
  return new Date(weekStart).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

const countText = (count: number) => `${count} ${count === 1 ? 'application' : 'applications'}`;

export function WeeklyChart({ weekly }: { weekly: WeeklyCount[] }) {
  return (
    <figure>
      <div className="h-56" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={weekly}
            accessibilityLayer={false}
            margin={{ top: 8, right: 0, bottom: 0, left: -28 }}
          >
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="weekStart"
              tickFormatter={formatWeek}
              tick={TICK}
              tickLine={false}
              axisLine={{ stroke: 'var(--border)' }}
              minTickGap={8}
            />
            <YAxis
              allowDecimals={false}
              domain={[0, (max: number) => Math.max(max, 4)]}
              tick={TICK}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: 'var(--muted)' }}
              content={({ active, payload }) => {
                const week = payload?.[0]?.payload as WeeklyCount | undefined;
                if (!active || !week) return null;
                return (
                  <div className="bg-popover rounded-lg border px-3 py-2 text-sm shadow-md">
                    <p className="font-medium">{countText(week.count)}</p>
                    <p className="text-muted-foreground">Week of {formatWeek(week.weekStart)}</p>
                  </div>
                );
              }}
            />
            <Bar
              dataKey="count"
              fill="var(--chart-1)"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Applications per week</caption>
        <tbody>
          {weekly.map(({ weekStart, count }) => (
            <tr key={weekStart}>
              <th scope="row">Week of {formatWeek(weekStart)}</th>
              <td>{count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
