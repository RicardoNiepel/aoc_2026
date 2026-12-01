// Fetching the puzzle text and the personal input from adventofcode.com, politely.
// Rules followed: never before unlock, the input only when it is missing, the puzzle page only when asked again,
// a descriptive User-Agent, and the session cookie is read from the environment and never printed.
import fs from 'node:fs';
import path from 'node:path';
import { UserError, pad2, readJson, setting, writeJson } from './util.mjs';

const BASE = 'https://adventofcode.com';
const DEFAULT_USER_AGENT = 'aoc-toolkit (personal learning repository; set AOC_USER_AGENT to add contact details)';

export const DEFAULT_YEAR = 2026;

export const lastDay = (year) => (year >= 2025 ? 12 : 25);

/** Puzzles unlock at 05:00 UTC (midnight in New York) on December <day>. */
export const unlockTime = (year, day) => new Date(Date.UTC(year, 11, day, 5, 0, 0));

const ENTITIES = { '&lt;': '<', '&gt;': '>', '&amp;': '&', '&quot;': '"', '&#39;': "'", '&apos;': "'", '&nbsp;': ' ' };

function decode(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, body) => {
    if (body[0] === '#') {
      const code = body[1].toLowerCase() === 'x' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : entity;
    }
    return ENTITIES[entity.toLowerCase()] ?? entity;
  });
}

const stripTags = (html) => html.replace(/<[^>]+>/g, '');
const absolute = (href) => (href.startsWith('/') ? `${BASE}${href}` : href);

export function extractArticles(page) {
  return [...page.matchAll(/<article class="day-desc">([\s\S]*?)<\/article>/g)].map((match) => match[1]);
}

export function extractTitle(page) {
  const match = /<h2>---\s*Day\s+(\d+):\s*([\s\S]*?)\s*---<\/h2>/.exec(page);
  return match ? decode(stripTags(match[2])).trim() : '';
}

/** The answers shown on a page once a part is solved: "Your puzzle answer was <code>X</code>." */
export function extractAcceptedAnswers(page) {
  return [...page.matchAll(/Your puzzle answer was <code>([\s\S]*?)<\/code>/g)].map((match) => decode(stripTags(match[1])).trim());
}

/** Converts the small subset of HTML that puzzle descriptions use into Markdown. Entities are decoded last. */
export function htmlToMarkdown(html) {
  let md = html.replace(/\r\n?/g, '\n');
  md = md.replace(
    /<pre><code>([\s\S]*?)<\/code><\/pre>/g,
    (_, code) => `\n\n\`\`\`text\n${stripTags(code).replace(/\n+$/, '')}\n\`\`\`\n\n`,
  );
  md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, (_, text) => `\n\n## ${stripTags(text).replace(/^[\s-]+|[\s-]+$/g, '')}\n\n`);
  md = md.replace(
    /<em><code>([\s\S]*?)<\/code><\/em>|<code><em>([\s\S]*?)<\/em><\/code>/g,
    (_, a, b) => `**\`${stripTags(a ?? b)}\`**`,
  );
  md = md.replace(/<code>([\s\S]*?)<\/code>/g, (_, code) => `\`${stripTags(code)}\``);
  md = md.replace(/<em[^>]*>([\s\S]*?)<\/em>/g, '**$1**');
  md = md.replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, text) => `[${stripTags(text)}](${absolute(href)})`);
  md = md.replace(/<\/li>\s*<li>/g, '</li><li>');
  md = md.replace(/<li>([\s\S]*?)<\/li>/g, (_, text) => `* ${text.trim()}\n`);
  md = md.replace(/<\/?(ul|ol)[^>]*>/g, '\n');
  md = md.replace(/<br\s*\/?>/g, '\n');
  md = md.replace(/<\/p>/g, '\n\n').replace(/<p[^>]*>/g, '');
  md = decode(stripTags(md));
  return `${md.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

async function get(url, headers) {
  let response;
  try {
    response = await fetch(url, { headers, redirect: 'manual', signal: AbortSignal.timeout(20_000) });
  } catch (error) {
    const reason = error?.cause?.message ?? error.message;
    const untrusted = /CERT|SELF_SIGNED|UNABLE_TO_VERIFY/.test(error?.cause?.code ?? '');
    const hint = untrusted ? ' Run again with the environment variable NODE_USE_SYSTEM_CA=1 so Node uses the system certificate store.' : '';
    throw new UserError(`Could not reach ${new URL(url).host}: ${reason}.${hint}`);
  }
  if (response.status === 200) return response.text();
  const detail = (await response.text()).replace(/\s+/g, ' ').trim().slice(0, 160);
  const login = [302, 400, 401, 403, 500].includes(response.status)
    ? ' The session cookie is probably missing or expired: copy a fresh value from the browser into .env as AOC_SESSION.'
    : '';
  throw new UserError(`${url} answered ${response.status}${detail ? ` (${detail})` : ''}.${login}`);
}

/** Downloads what is missing for a day into data/dayNN/ and returns a report for printing. */
export async function fetchDay({ root, day, refresh = false, year }) {
  const aocYear = Number(year || setting(root, 'AOC_YEAR') || DEFAULT_YEAR);
  if (day < 1 || day > lastDay(aocYear)) {
    throw new UserError(`Advent of Code ${aocYear} has days 1 to ${lastDay(aocYear)}, so day ${day} cannot be fetched.`);
  }
  const unlock = unlockTime(aocYear, day);
  if (Date.now() < unlock.getTime()) {
    throw new UserError(`Day ${day} unlocks at ${unlock.toISOString()} (${unlock.toLocaleString()} local time). Nothing was requested.`);
  }

  const dir = path.join(root, 'data', `day${pad2(day)}`);
  fs.mkdirSync(dir, { recursive: true });
  const session = setting(root, 'AOC_SESSION').replace(/^session=/, '');
  const headers = { 'User-Agent': setting(root, 'AOC_USER_AGENT') || DEFAULT_USER_AGENT };
  if (session) headers.Cookie = `session=${session}`;

  const report = { day, year: aocYear, dir: path.relative(root, dir), puzzle: 'kept', input: 'kept', title: '', parts: 0, notes: [] };
  const puzzleFile = path.join(dir, 'puzzle.md');
  const metaFile = path.join(dir, 'meta.json');

  if (refresh || !fs.existsSync(puzzleFile)) {
    const url = `${BASE}/${aocYear}/day/${day}`;
    const page = await get(url, headers);
    const articles = extractArticles(page);
    if (articles.length === 0) throw new UserError('The page contained no puzzle text. Is the day unlocked?');
    const title = extractTitle(page) || `Day ${day}`;
    const front = [
      '---',
      `title: ${JSON.stringify(`Day ${day}: ${title}`)}`,
      `day: ${day}`,
      `year: ${aocYear}`,
      `url: ${url}`,
      `fetched: ${new Date().toISOString()}`,
      `parts: ${articles.length}`,
      '---',
      '',
      '',
    ].join('\n');
    fs.writeFileSync(puzzleFile, front + articles.map(htmlToMarkdown).join('\n'));
    writeJson(metaFile, { day, year: aocYear, title, url, parts: articles.length, fetchedAt: new Date().toISOString() });
    report.puzzle = refresh ? 'refreshed' : 'downloaded';
    report.title = title;
    report.parts = articles.length;

    const accepted = extractAcceptedAnswers(page);
    if (accepted.length > 0) {
      const answersFile = path.join(dir, 'answers.json');
      const answers = readJson(answersFile, {});
      accepted.forEach((value, index) => {
        answers[`part${index + 1}`] ??= value;
      });
      writeJson(answersFile, answers);
      report.notes.push(`Recorded ${accepted.length} accepted answer(s) from the page in answers.json.`);
    }
  } else {
    const meta = readJson(metaFile, {});
    report.title = meta.title ?? '';
    report.parts = meta.parts ?? 0;
  }

  const inputFile = path.join(dir, 'input.txt');
  if (!fs.existsSync(inputFile)) {
    if (session) {
      const text = await get(`${BASE}/${aocYear}/day/${day}/input`, headers);
      fs.writeFileSync(inputFile, text);
      report.input = `downloaded (${text.length} bytes)`;
    } else {
      report.input = 'missing';
      report.notes.push('No AOC_SESSION is set, so the input was not downloaded. Save it as input.txt in that folder, or add AOC_SESSION to .env.');
    }
  }
  return report;
}
