// LinkedIn posts must @mention the speaker and the speaker's own community when we know them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, readJson } from '../src/lib/event.js';

const copyWith = (patch) => {
  const ev = readJson('events/example.json');
  ev.slug = `2026-08-26-mention-test-${process.pid}`;
  patch(ev);
  const tmp = path.join(os.tmpdir(), `${ev.slug}.json`);
  fs.writeFileSync(tmp, JSON.stringify(ev));
  const out = path.join(ROOT, 'output', ev.slug);
  // the copy step only attaches posters; any PNG stands in so it doesn't have to render
  fs.mkdirSync(out, { recursive: true });
  for (const k of ['landscape', 'portrait', 'portrait.xhs']) fs.copyFileSync(path.join(ROOT, 'assets/speakers/scott.png'), path.join(out, `${ev.slug}.${k}.png`));
  try {
    const r = spawnSync('node', ['src/steps/3-write-copy.js', tmp], { cwd: ROOT, encoding: 'utf8' });
    const md = (f) => fs.readFileSync(path.join(out, 'linkedin', fs.readdirSync(path.join(out, 'linkedin')).find(n => n.startsWith(f) && n.endsWith('.md'))), 'utf8');
    const txt = fs.readFileSync(path.join(out, 'linkedin', fs.readdirSync(path.join(out, 'linkedin')).find(n => n.startsWith('领英-post') && n.endsWith('.txt'))), 'utf8');
    return { r, post: md('领英-post'), recap: md('领英-recap'), txt };
  } finally {
    fs.rmSync(tmp, { force: true });
    fs.rmSync(out, { recursive: true, force: true });
  }
};

test('speaker + community with LinkedIn pages: the .md tells the publisher to @mention both, the .txt stays clean', () => {
  const { r, post, recap, txt } = copyWith(ev => {
    ev.speaker.linkedin = 'https://www.linkedin.com/in/example-speaker/';
    ev.speaker.community = { name: 'Example User Group', linkedin: 'https://www.linkedin.com/company/example-ug/' };
    ev.copy.linkedin.closing += ' Scott also runs Example User Group.';
    ev.recap.linkedin.closing = '— Scott, Example User Group';
  });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(post, /@提及.*Scott.*example-speaker/);
  assert.match(post, /@提及.*Example User Group.*example-ug/);
  assert.match(recap, /@提及.*Example User Group/);
  assert.doesNotMatch(txt, /@提及/);
});

test('community set but not named in the LinkedIn text: the copy step fails and says why', () => {
  const { r } = copyWith(ev => { ev.speaker.community = { name: 'Example User Group' }; });
  assert.notEqual(r.status, 0);
  assert.match(r.stdout + r.stderr, /Example User Group.*@mention/);
});
