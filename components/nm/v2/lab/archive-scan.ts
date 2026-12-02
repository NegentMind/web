import { execFileSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import path from "node:path";

export const WORKSPACE_ROOT = path.resolve(process.cwd(), "..");

const IMAGE_EXT = new Set([".png", ".gif", ".jpg", ".jpeg", ".webp", ".svg"]);
const VIDEO_EXT = new Set([".mp4", ".webm"]);
const SKIP_DIRS = new Set(["node_modules", ".next", ".git", ".open-next"]);
const GLYPHS_DIR = "os/brand/assets/orbital/font/glyphs";
const REPOS = ["os", "web", ".github", "media"] as const;

const SCAN_ROOTS = [
  "os/brand/assets",
  "os/brand/specimens",
  "media/hyperframes/out",
  "media/hyperframes/assets",
  "media/remotion/out",
  ".github/profile",
  "web/public",
  "web/app",
] as const;

const CANONICAL: readonly RegExp[] = [
  /^os\/brand\/assets(\/|$)/,
  /^os\/brand\/specimens(\/|$)/,
  /^media\/[^/]+\/out(\/|$)/,
  /^media\/[^/]+\/assets(\/|$)/,
  /^web\/public(\/|$)/,
  /^web\/app(\/|$)/,
  /^\.github\/profile(\/|$)/,
];

export type ArchiveKind = "image" | "video";
export type GitState = "tracked" | "untracked";

export type ArchiveItem = {
  id: string;
  rel: string;
  name: string;
  kind: ArchiveKind;
  bytes: number;
  git: GitState;
  outside: boolean;
  frames?: number;
};

export type ArchiveGroup = {
  folder: string;
  outside: boolean;
  items: ArchiveItem[];
  bytes: number;
};

type RawFile = { rel: string; bytes: number; kind: ArchiveKind };

const toPosix = (value: string) => value.split(path.sep).join("/");
const isFramesDir = (name: string) => name.startsWith("_frames");

function kindOf(file: string): ArchiveKind | null {
  const ext = path.extname(file).toLowerCase();
  if (IMAGE_EXT.has(ext)) return "image";
  if (VIDEO_EXT.has(ext)) return "video";
  return null;
}

function walk(relDir: string, out: RawFile[]) {
  if (relDir === GLYPHS_DIR) return;
  let entries;
  try {
    entries = readdirSync(path.join(WORKSPACE_ROOT, relDir), { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(rel, out);
      continue;
    }
    const kind = kindOf(entry.name);
    if (!kind) continue;
    out.push({ rel, bytes: statSync(path.join(WORKSPACE_ROOT, rel)).size, kind });
  }
}

function trackedByRepo(): Map<string, Set<string>> {
  const result = new Map<string, Set<string>>();
  for (const repo of REPOS) {
    const set = new Set<string>();
    try {
      const output = execFileSync("git", ["ls-files", "-z"], {
        cwd: path.join(WORKSPACE_ROOT, repo),
        maxBuffer: 64 * 1024 * 1024,
        encoding: "utf8",
      });
      for (const file of output.split("\0")) if (file) set.add(`${repo}/${file}`);
    } catch {
      /* repo missing or not initialised: everything under it reads as untracked */
    }
    result.set(repo, set);
  }
  return result;
}

function framesRoot(rel: string): string | null {
  const parts = rel.split("/");
  const index = parts.findIndex((part, i) => i < parts.length - 1 && isFramesDir(part));
  return index === -1 ? null : parts.slice(0, index + 1).join("/");
}

export function scanArchive(): ArchiveGroup[] {
  const raw: RawFile[] = [];
  for (const root of SCAN_ROOTS) walk(root, raw);

  const seen = new Set(raw.map((file) => file.rel));
  const broad: RawFile[] = [];
  walk("", broad);
  for (const file of broad) {
    const rel = file.rel;
    if (!seen.has(rel) && !CANONICAL.some((pattern) => pattern.test(rel))) {
      raw.push(file);
      seen.add(rel);
    }
  }

  const tracked = trackedByRepo();
  const gitOf = (rel: string): GitState => {
    const repo = REPOS.find((name) => rel.startsWith(`${name}/`));
    return repo && tracked.get(repo)?.has(rel) ? "tracked" : "untracked";
  };

  const sorted = [...raw].sort((a, b) => a.rel.localeCompare(b.rel));
  const collapsed = new Map<string, RawFile[]>();
  const singles: RawFile[] = [];
  for (const file of sorted) {
    const frames = framesRoot(file.rel);
    if (frames) collapsed.set(frames, [...(collapsed.get(frames) ?? []), file]);
    else singles.push(file);
  }

  type Draft = Omit<ArchiveItem, "id">;
  const drafts: Draft[] = singles.map((file) => ({
    rel: file.rel,
    name: path.posix.basename(file.rel),
    kind: file.kind,
    bytes: file.bytes,
    git: gitOf(file.rel),
    outside: !CANONICAL.some((pattern) => pattern.test(file.rel)),
  }));
  for (const [folder, files] of collapsed) {
    const first = files[0];
    drafts.push({
      rel: first.rel,
      name: `${path.posix.basename(folder)}/ (${files.length} frames)`,
      kind: first.kind,
      bytes: files.reduce((sum, file) => sum + file.bytes, 0),
      git: files.every((file) => gitOf(file.rel) === "tracked") ? "tracked" : "untracked",
      outside: !CANONICAL.some((pattern) => pattern.test(first.rel)),
      frames: files.length,
    });
  }
  drafts.sort((a, b) => a.rel.localeCompare(b.rel));

  const groups = new Map<string, ArchiveGroup>();
  drafts.forEach((draft, index) => {
    const item: ArchiveItem = { ...draft, id: `A-${String(index + 1).padStart(3, "0")}` };
    const root = item.frames ? (framesRoot(item.rel) as string) : item.rel;
    const folder = path.posix.dirname(root);
    const key = `${item.outside ? "fuera" : "ok"}::${folder}`;
    const group = groups.get(key) ?? {
      folder,
      outside: item.outside,
      items: [],
      bytes: 0,
    };
    group.items.push(item);
    group.bytes += item.bytes;
    groups.set(key, group);
  });

  return [...groups.values()].sort(
    (a, b) => Number(a.outside) - Number(b.outside) || a.folder.localeCompare(b.folder),
  );
}
