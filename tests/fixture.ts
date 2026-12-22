import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const repository = resolve(import.meta.dirname, "..");
export const CLI = join(repository, "dist", "cli.js");

/** The `@brio-js/core` of a fixture project: the one installed here, a manifest with another version, or none. */
export type FixtureCore = "installed" | "missing" | { version: string };

/** Creates a game project in a temporary folder. */
export function createProject(core: FixtureCore, files: Record<string, string> = {}): string {
    const root = realpathSync(mkdtempSync(join(tmpdir(), "brio-mcp-")));
    const manifest = {
        name: "fixture-game",
        dependencies: { "@brio-js/core": "^0.4.0", "not-installed": "1.0.0" },
    };
    const content: Record<string, string> = { "package.json": JSON.stringify(manifest), ...files };
    if (typeof core === "object")
        content["node_modules/@brio-js/core/package.json"] = JSON.stringify({
            name: "@brio-js/core",
            ...core,
        });
    for (const [path, text] of Object.entries(content)) {
        mkdirSync(dirname(join(root, path)), { recursive: true });
        writeFileSync(join(root, path), text);
    }
    if (core === "installed") {
        mkdirSync(join(root, "node_modules", "@brio-js"), { recursive: true });
        symlinkSync(
            join(repository, "node_modules", "@brio-js", "core"),
            join(root, "node_modules", "@brio-js", "core"),
        );
    }
    return root;
}

/** Runs the built command in `cwd` with a closed stdin. */
export function run(
    cwd: string,
    ...args: string[]
): { code: number | null; stdout: string; stderr: string } {
    const { status, stdout, stderr } = spawnSync(process.execPath, [CLI, ...args], {
        cwd,
        encoding: "utf8",
        input: "",
    });
    return { code: status, stdout, stderr };
}
