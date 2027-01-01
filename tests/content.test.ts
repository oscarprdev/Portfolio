import { describe, expect, it } from 'vitest';
import { buildMailto } from '../src/lib/mailto';
import { splitSentences } from '../src/lib/text';
import { sortVersions, toProjectVersion } from '../src/lib/versions';
import type { Project } from '../src/data/projects';

describe('buildMailto', () => {
  const message = { name: 'Ada', from: 'ada@example.com', message: 'Hi there & hello?\nBye' };

  it('returns null while no address is configured', () => {
    expect(buildMailto('', message)).toBeNull();
    expect(buildMailto('   ', message)).toBeNull();
  });

  it('encodes the subject and body', () => {
    expect(buildMailto('me@example.com', message)).toBe(
      'mailto:me@example.com?subject=Message%20from%20Ada&body=Hi%20there%20%26%20hello%3F%0D%0ABye%0D%0A%0D%0AAda%0D%0Aada%40example.com',
    );
  });

  it('does not let a name inject headers', () => {
    const url = buildMailto('me@example.com', { ...message, name: 'A\r\nBcc: x' })!;
    expect(url.split('&')[0]).toBe('mailto:me@example.com?subject=Message%20from%20A%20Bcc%3A%20x');
  });
});

describe('splitSentences', () => {
  it('splits on sentence ends and keeps the punctuation', () => {
    expect(splitSentences('I use Node.js daily. Really! Yes?')).toEqual(['I use Node.js daily.', 'Really!', 'Yes?']);
  });
});

describe('project versions', () => {
  const project: Project = { repo: 'demo', name: 'Demo', description: 'A demo.' };
  const commit = { html_url: 'https://github.com/x/demo/commit/1', commit: { committer: { date: '2026-05-01T00:00:00Z' } } };

  it('points the product and version links at the deployment', () => {
    const version = toProjectVersion({ ...project, deployment: 'https://demo.dev' }, commit, 'x');
    expect(version).toMatchObject({
      url: 'https://demo.dev',
      repoUrl: 'https://github.com/x/demo',
      versionUrl: 'https://demo.dev',
      updatedAt: '2026-05-01T00:00:00Z',
    });
  });

  it('falls back to the repo, and to the commit for the version', () => {
    const version = toProjectVersion(project, commit, 'x');
    expect(version.url).toBe('https://github.com/x/demo');
    expect(version.versionUrl).toBe(commit.html_url);
  });

  it('keeps the project when the commit cannot be read', () => {
    const version = toProjectVersion(project, null, 'x');
    expect(version.updatedAt).toBeUndefined();
    expect(version.versionUrl).toBe('https://github.com/x/demo');
  });

  it('puts pinned first in declared order, then the most recent, undated last', () => {
    const make = (repo: string, updatedAt?: string, pinned?: boolean) => ({
      ...toProjectVersion({ ...project, repo, pinned }, null, 'x'),
      updatedAt,
    });
    const sorted = sortVersions([
      make('old', '2025-01-01'),
      make('unknown'),
      make('pin-a', '2024-01-01', true),
      make('new', '2026-01-01'),
      make('pin-b', '2026-01-01', true),
    ]);
    expect(sorted.map((v) => v.repo)).toEqual(['pin-a', 'pin-b', 'new', 'old', 'unknown']);
  });
});
