import { execSync } from 'node:child_process';

// Last-modified dates for content files, from git, for structured data. Read once per build.
// A shallow clone would give every file the date of the latest commit, which would be false,
// so in that case (or without git at all) no dates are returned and pages simply omit them.
let cache: Map<string, string> | null = null;

function load(): Map<string, string> {
  const dates = new Map<string, string>();
  try {
    const shallow = execSync('git rev-parse --is-shallow-repository', { encoding: 'utf8' }).trim();
    if (shallow !== 'false') return dates;
    const log = execSync('git log --format=@%cI --name-only -- content', {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    });
    let current = '';
    for (const line of log.split('\n')) {
      if (line.startsWith('@')) current = line.slice(1).trim();
      else if (line.trim() && !dates.has(line.trim())) dates.set(line.trim(), current);
    }
  } catch {
    // No git, or not a repository: leave the map empty.
  }
  return dates;
}

// path is relative to the repository root, e.g. "content/docs/modeling/model-size.mdx".
export function lastModified(path: string): string | undefined {
  cache ??= load();
  return cache.get(path.replace(/\\/g, '/'));
}
