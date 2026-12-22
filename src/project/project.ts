import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { BRIO_MCP_VERSION, coreVersionProblem } from "../version.js";

/** A problem of the project that its owner has to fix; the message says how. */
export class ProjectError extends Error {
    override name = "ProjectError";
}

export interface InstalledPackage {
    name: string;
    /** Range declared in the project's `package.json`. */
    declared: string;
    /** Version found in `node_modules`, or `null` when it is not installed. */
    installed: string | null;
}

export interface EntryPoint {
    /** Path of the module, relative to the project root. */
    path: string;
    /** The page that loads it, relative to the project root, or `null` for a module found by its usual name. */
    page: string | null;
}

export interface ProjectInfo {
    root: string;
    name: string | null;
    core: { version: string; path: string };
    mcp: { version: string };
    node: string;
    packages: InstalledPackage[];
    entryPoints: EntryPoint[];
}

const USUAL_ENTRIES = ["src/main", "src/index", "src/game", "main", "game", "index"].flatMap(
    (name) => [`${name}.ts`, `${name}.js`],
);

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readManifest(path: string): Record<string, unknown> {
    let value: unknown;
    try {
        value = JSON.parse(readFileSync(path, "utf8"));
    } catch (error) {
        throw new ProjectError(
            `${path} cannot be read: ${error instanceof Error ? error.message : String(error)}`,
        );
    }
    if (!isRecord(value)) throw new ProjectError(`${path} is not a JSON object.`);
    return value;
}

/** The nearest folder with a `package.json`, from `start` upwards. */
export function findProjectRoot(start: string): string {
    for (let folder = resolve(start); ; folder = dirname(folder)) {
        if (existsSync(join(folder, "package.json"))) return folder;
        if (dirname(folder) === folder)
            throw new ProjectError(
                `No package.json in ${resolve(start)} or above it. Run brio-mcp inside a game project, or pass --project <folder>.`,
            );
    }
}

/** Finds an installed package the way Node.js would from the project, without needing it to export its manifest. */
function findInstalled(root: string, name: string): { version: string; path: string } | undefined {
    for (const folder of createRequire(join(root, "package.json")).resolve.paths(name) ?? []) {
        const path = join(folder, name);
        if (!existsSync(join(path, "package.json"))) continue;
        const { version } = readManifest(join(path, "package.json"));
        if (typeof version === "string") return { version, path };
    }
    return undefined;
}

/** The copy of core the project uses. Throws a {@link ProjectError} when it is missing or out of range. */
export function resolveCore(root: string): { version: string; path: string } {
    const core = findInstalled(root, "@brio-js/core");
    if (!core)
        throw new ProjectError(
            `@brio-js/mcp ${BRIO_MCP_VERSION} found no @brio-js/core installed in ${root}. Run: npm install @brio-js/core`,
        );
    const problem = coreVersionProblem(core.version);
    if (problem) throw new ProjectError(problem);
    return core;
}

function readPackages(root: string, manifest: Record<string, unknown>): InstalledPackage[] {
    const declared = new Map<string, string>();
    for (const field of ["dependencies", "devDependencies"]) {
        const group = manifest[field];
        if (!isRecord(group)) continue;
        for (const [name, range] of Object.entries(group))
            if (typeof range === "string") declared.set(name, range);
    }
    return [...declared]
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([name, range]) => ({
            name,
            declared: range,
            installed: findInstalled(root, name)?.version ?? null,
        }));
}

/** The modules loaded by the pages in the project root, then modules with a usual entry name no page loads. */
function findEntryPoints(root: string): EntryPoint[] {
    const entries: EntryPoint[] = [];
    const pages = readdirSync(root)
        .filter((name) => name.endsWith(".html"))
        .sort();
    for (const page of pages) {
        for (const [tag] of readFileSync(join(root, page), "utf8").matchAll(/<script\b[^>]*>/gi)) {
            const src = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
            if (!src || !/\btype\s*=\s*["']module["']/i.test(tag) || /^(?:[a-z]+:)?\/\//i.test(src))
                continue;
            entries.push({ path: src.replace(/^\.?\//, "").replace(/[?#].*$/, ""), page });
        }
    }
    for (const path of USUAL_ENTRIES) {
        if (existsSync(join(root, path)) && !entries.some((entry) => entry.path === path))
            entries.push({ path, page: null });
    }
    return entries;
}

/** Reads what the server reports about a project. Nothing is cached, so the answer follows edits and installs. */
export function inspectProject(root: string): ProjectInfo {
    const manifest = readManifest(join(root, "package.json"));
    return {
        root,
        name: typeof manifest.name === "string" ? manifest.name : null,
        core: resolveCore(root),
        mcp: { version: BRIO_MCP_VERSION },
        node: process.versions.node,
        packages: readPackages(root, manifest),
        entryPoints: findEntryPoints(root),
    };
}
