import { owner, projects } from '../data/projects';
import { fetchOrWarn } from './fetch';
import { sortVersions, toProjectVersion, type Commit, type ProjectVersion } from './versions';

function latestCommit(repo: string): Promise<Commit | null> {
  const token = import.meta.env.GITHUB_TOKEN;
  return fetchOrWarn<Commit | null>(
    `https://api.github.com/repos/${owner}/${repo}/commits?per_page=1`,
    async (res) => ((await res.json()) as Commit[])[0] ?? null,
    {
      label: `the latest commit of ${repo}`,
      init: {
        headers: {
          Accept: 'application/vnd.github+json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
    },
  );
}

/** Reads the last commit of every project at build time, so each deploy refreshes the versions. */
export async function getProjectVersions(): Promise<ProjectVersion[]> {
  const versions = await Promise.all(
    projects.map(async (project) => toProjectVersion(project, await latestCommit(project.repo), owner)),
  );
  return sortVersions(versions);
}
