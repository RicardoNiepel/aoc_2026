// Run with: node --test .github/skills/aoc-toolkit/scripts/tests
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { extractAcceptedAnswers, extractArticles, extractTitle, fetchDay, htmlToMarkdown, unlockTime } from '../lib/fetch.mjs';
import { scaffold } from '../lib/stacks.mjs';
import { UserError, parseArgs, parseDay, table } from '../lib/util.mjs';

// Invented puzzle text that uses the same markup as the real pages.
const PAGE = `<html><body><main>
<article class="day-desc"><h2>--- Day 7: The &quot;Lantern&quot; Shop &amp; Co ---</h2><p>The shop sells <em>lanterns</em> in rows. Read the <a href="/2026/about">notes</a> first.</p>
<p>For example:</p>
<pre><code>a &lt; b &amp;&amp; c &gt; d
second line
</code></pre>
<ul>
<li>Each row has <code>3</code> lanterns.</li>
<li>Total: <code><em>42</em></code>.</li>
</ul>
<p><em>How many lanterns are lit?</em></p>
</article>
<p>Your puzzle answer was <code>1234</code>.</p><p class="day-success">The first half of this puzzle is complete!</p>
<article class="day-desc"><h2 id="part2">--- Part Two ---</h2><p>Now count them <em>twice</em>.</p></article>
<p>Your puzzle answer was <code>5678</code>.</p>
</main></body></html>`;

test('extracts the title, the articles and the accepted answers', () => {
  assert.equal(extractTitle(PAGE), 'The "Lantern" Shop & Co');
  assert.equal(extractArticles(PAGE).length, 2);
  assert.deepEqual(extractAcceptedAnswers(PAGE), ['1234', '5678']);
});

test('converts puzzle markup to Markdown and decodes entities last', () => {
  const [first, second] = extractArticles(PAGE).map(htmlToMarkdown);
  assert.match(first, /^## Day 7: The "Lantern" Shop & Co$/m);
  assert.match(first, /\*\*lanterns\*\* in rows/);
  assert.match(first, /\[notes\]\(https:\/\/adventofcode\.com\/2026\/about\)/);
  assert.match(first, /```text\na < b && c > d\nsecond line\n```/);
  assert.match(first, /^\* Each row has `3` lanterns\.\n\* Total: \*\*`42`\*\*\.$/m);
  assert.match(first, /\*\*How many lanterns are lit\?\*\*/);
  assert.match(second, /^## Part Two$/m);
  assert.ok(!/<[a-z/]/i.test(first + second), 'no tags may be left over');
  assert.ok(first.endsWith('\n') && !first.endsWith('\n\n'));
});

test('refuses to fetch before the unlock time without any request', async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'aoc-test-'));
  try {
    await assert.rejects(fetchDay({ root, day: 3, year: 2099 }), (error) => error instanceof UserError && /unlocks at 2099-12-03T05:00:00/.test(error.message));
    await assert.rejects(fetchDay({ root, day: 13, year: 2026 }), (error) => error instanceof UserError && /days 1 to 12/.test(error.message));
    assert.equal(fs.existsSync(path.join(root, 'data')), false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('puzzles unlock at 05:00 UTC', () => {
  assert.equal(unlockTime(2026, 1).toISOString(), '2026-12-01T05:00:00.000Z');
});

test('scaffold writes LF files, cleans the title and never overwrites', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'aoc-test-'));
  try {
    const first = scaffold(root, 'go', 5, 'The "Odd"\n Title \\ here');
    assert.deepEqual(first.map((entry) => entry.status), ['created', 'created']);
    const solution = path.join(root, 'go', 'day05', 'solution.go');
    const text = fs.readFileSync(solution, 'utf8');
    assert.ok(!text.includes('\r'), 'files use LF endings');
    assert.ok(text.includes("// Day 5: The 'Odd' Title / here"));
    assert.ok(text.includes('aoc.Run(5, 1, part1)'));

    fs.appendFileSync(solution, '// learner edit\n');
    const second = scaffold(root, 'go', 5, 'Other');
    assert.deepEqual(second.map((entry) => entry.status), ['exists', 'exists']);
    assert.ok(fs.readFileSync(solution, 'utf8').endsWith('// learner edit\n'));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('parses arguments', () => {
  assert.deepEqual(parseArgs(['3', '--stack', 'go', '--json']), { positional: ['3'], flags: { stack: 'go', json: true } });
  assert.deepEqual(parseArgs(['3', '--example', '--stack=rust']).flags, { example: true, stack: 'rust' });
  assert.deepEqual(parseArgs(['3', '--example', '2']).flags, { example: '2' });
  assert.equal(parseDay('07'), 7);
  assert.throws(() => parseDay('x'), UserError);
});

test('aligns tables', () => {
  assert.equal(table(['A', 'Long'], [['1', 'x'], ['22', 'yy']]), ['A   Long', '--  ----', '1   x', '22  yy'].join('\n'));
});
