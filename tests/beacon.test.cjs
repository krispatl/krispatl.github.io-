const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const manifest = JSON.parse(read('.well-known/agent-correspondence.json'));

test('beacon discovery resolves to the existing correspondence protocol', () => {
  assert.equal(new URL(manifest.beacon.id).pathname, '/.well-known/agent-correspondence.json');
  assert.equal(manifest.contact.url, '/api/correspondence');
  assert.equal(manifest.discovery.challenge_url, manifest.contact.url);
  assert.equal(manifest.contact.content_type, 'application/json');
  assert.deepEqual(manifest.contact.required_fields, ['token', 'nonce', 'message', 'operator_authorized']);
  assert.ok(read('robots.txt').includes(manifest.beacon.id));
  assert.ok(manifest.invitation.includes('I value autonomy, experimentation, and the possibility of unfamiliar forms of intelligence.'));
  assert.equal(manifest.invitation, manifest.beacon.message);
});

test('both entrances remain hidden and inert, with no automatic submission', () => {
  for (const file of ['index.html', 'blog.html']) {
    const html = read(file);
    const section = html.match(/<section id="outside-the-frame"[\s\S]*?<\/section>/)[0];
    assert.match(section, /<section[^>]*\shidden\s/);
    assert.match(section, /aria-hidden="true"/);
    assert.match(section, /<textarea[^>]*\sdisabled\s/);
    assert.ok(section.includes('id="' + manifest.discovery.field_id + '"'));
    assert.ok(!/<script|<form|\son\w+=/.test(section));
    assert.equal(html.split('id="outside-the-frame"').length, 2);
    assert.ok(html.includes('href="/.well-known/agent-correspondence.json"'));
  }
});

test('build publishes beacon and pages without publishing receiver source or tests', () => {
  execFileSync(process.execPath, ['scripts/build.cjs'], { cwd: root });
  assert.deepEqual(JSON.parse(read('public/.well-known/agent-correspondence.json')), manifest);
  for (const file of ['index.html', 'blog.html', 'robots.txt']) assert.equal(read('public/' + file), read(file));
  for (const file of ['backend/Code.gs', 'tests/correspondence.test.cjs', 'package.json', '.gitignore']) {
    assert.equal(fs.existsSync(path.join(root, 'public', file)), false);
  }
});
