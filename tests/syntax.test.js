import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const parser = `
import { readFileSync } from 'node:fs';
import { SourceTextModule } from 'node:vm';
for (const file of process.argv.slice(1)) {
  try {
    new SourceTextModule(readFileSync(file, 'utf8'), { identifier: file });
  } catch (error) {
    console.error(file + '\\n' + error.stack);
    process.exitCode = 1;
  }
}`;

// Every browser module must remain parseable on its own.
describe('source syntax', () => {
  it('parses every JavaScript module in src', () => {
    const files = readdirSync(new URL('../src/', import.meta.url))
      .filter((file) => file.endsWith('.js'))
      .map((file) => new URL(`../src/${file}`, import.meta.url).pathname);
    expect(files.length).toBeGreaterThan(0);
    expect(
      () => execFileSync(process.execPath, [
        '--experimental-vm-modules', '--input-type=module', '--eval', parser, ...files
      ], { stdio: 'pipe' })
    ).not.toThrow();
  });
});
