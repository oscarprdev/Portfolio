import { owner, projects, type Project } from '../data/projects';

export interface ProjectVersion extends Project {
  repoUrl: string;
  /** Where the "updated" version points: the deployment, or the commit when there is none. */
  versionUrl: string;
  updatedAt: string;
}

interface Commit {
  html_url: string;
  commit: { committer: { date: string } };
}

async function latestCommit(repo: string): Promise<Commit | null> {
  const token = import.meta.env.GITHUB_TOKEN;
  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits?per_page=1`, {
      headers: {
        Accept: 'application/vnd.github+json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) return null;
    const [commit] = (await res.json()) as Commit[];
    return commit ?? null;
  } catch {
    return null;
  }
}

/** Reads the last commit of every project at build time, so each deploy refreshes the versions. */
export async function getProjectVersions(): Promise<ProjectVersion[]> {
  const versions = await Promise.all(
    projects.map(async (project): Promise<ProjectVersion | null> => {
      const commit = await latestCommit(project.repo);
      if (!commit) return null;
      const repoUrl = `https://github.com/${owner}/${project.repo}`;
      return {
        ...project,
        repoUrl,
        versionUrl: project.deployment ?? commit.html_url,
        updatedAt: commit.commit.committer.date,
      };
    }),
  );
  return versions
    .filter((v): v is ProjectVersion => v !== null)
    .sort((a, b) => {
      // Pinned projects go first and keep their declared order (the sort is stable).
      if (a.pinned || b.pinned) return Number(b.pinned ?? false) - Number(a.pinned ?? false);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
}
