import type { Project } from '../data/projects';

export interface ProjectVersion extends Project {
  /** Where the project itself links: the product, or the repo when there is none. */
  url: string;
  repoUrl: string;
  /** Where the "updated" date points: the deployment, or the commit when there is none. */
  versionUrl: string;
  /** Missing when the commit could not be read at build time. */
  updatedAt?: string;
}

export interface Commit {
  html_url: string;
  commit: { committer: { date: string } };
}

export function toProjectVersion(project: Project, commit: Commit | null, owner: string): ProjectVersion {
  const repoUrl = `https://github.com/${owner}/${project.repo}`;
  return {
    ...project,
    url: project.deployment ?? repoUrl,
    repoUrl,
    versionUrl: project.deployment ?? commit?.html_url ?? repoUrl,
    updatedAt: commit?.commit.committer.date,
  };
}

/** Pinned projects go first and keep their declared order; the rest sort by last update. */
export function sortVersions(versions: readonly ProjectVersion[]): ProjectVersion[] {
  return versions.toSorted((a, b) => {
    if (a.pinned || b.pinned) return Number(b.pinned ?? false) - Number(a.pinned ?? false);
    return (b.updatedAt ?? '').localeCompare(a.updatedAt ?? '');
  });
}
