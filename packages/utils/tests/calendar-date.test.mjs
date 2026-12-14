import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { formatCalendarDate } from '../src/formatDate.ts';

test('calendar dates stay on the selected day in time zones on either side of UTC', () => {
  const moduleUrl = new URL('../src/formatDate.ts', import.meta.url).href;
  for (const TZ of ['America/Denver', 'America/Los_Angeles', 'UTC', 'Asia/Kolkata', 'Pacific/Auckland']) {
    const script = `import { formatCalendarDate, localDateInputValue } from ${JSON.stringify(moduleUrl)};
      console.log(JSON.stringify([formatCalendarDate('2026-12-15', 'en-US'), localDateInputValue(new Date(2026, 11, 13, 23, 30))]));`;
    const result = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', script], { env: { ...process.env, TZ }, encoding: 'utf8' }));
    assert.deepEqual(result, ['Dec 15, 2026', '2026-12-13'], TZ);
  }
});

test('empty and invalid dates do not print Invalid Date or roll into another month', () => {
  for (const value of ['', 'bad', '2026-02-29', '2026-13-01', '2026-01-00']) assert.equal(formatCalendarDate(value), '');
  assert.equal(formatCalendarDate('2028-02-29', 'en-US'), 'Feb 29, 2028');
});
