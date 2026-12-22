import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BRIO_MCP_VERSION, compareVersions, CORE_RANGE } from "../src/version.js";
import { createProject, run } from "./fixture.js";

const read = (...path: string[]): unknown => JSON.parse(readFileSync(join(...path), "utf8"));
const entry = { command: "npx", args: ["--no-install", "brio-mcp"] };

describe("brio-mcp init", () => {
    it("writes .mcp.json, prints it, and changes nothing the second time", () => {
        const root = createProject("installed");
        const first = run(root, "init");
        expect(first.code).toBe(0);
        expect(first.stdout).toMatch(/^written {4}\.mcp\.json/);
        expect(read(root, ".mcp.json")).toEqual({ mcpServers: { brio: entry } });
        expect(existsSync(join(root, ".cursor"))).toBe(false);
        const second = run(root, "init");
        expect(second.code).toBe(0);
        expect(second.stdout).toMatch(/^unchanged {2}\.mcp\.json/);
    });

    it("keeps the other servers and settings, and configures the clients found in the project", () => {
        const root = createProject("installed", {
            ".mcp.json": '{"mcpServers":{"other":{"command":"x"}},"extra":1}',
            ".cursor/rules": "",
            ".vscode/settings.json": "{}",
        });
        expect(run(root, "init").code).toBe(0);
        expect(read(root, ".mcp.json")).toEqual({
            mcpServers: { other: { command: "x" }, brio: entry },
            extra: 1,
        });
        const args = [...entry.args, "--project", "${workspaceFolder}"];
        expect(read(root, ".cursor/mcp.json")).toEqual({
            mcpServers: { brio: { command: "npx", args } },
        });
        expect(read(root, ".vscode/mcp.json")).toEqual({
            servers: { brio: { type: "stdio", command: "npx", args } },
        });
    });

    it("replaces another brio entry only with --force", () => {
        const before = '{"mcpServers":{"brio":{"command":"mine"}}}';
        const root = createProject("installed", { ".mcp.json": before });
        const result = run(root, "init");
        expect(result.code).toBe(1);
        expect(result.stdout).toMatch(/--force/);
        expect(readFileSync(join(root, ".mcp.json"), "utf8")).toBe(before);
        expect(run(root, "init", "--force").code).toBe(0);
        expect(read(root, ".mcp.json")).toEqual({ mcpServers: { brio: entry } });
    });

    it("changes no file when one of them is not plain JSON", () => {
        const text = '{ // comment\n "servers": {} }';
        const root = createProject("installed", { ".vscode/mcp.json": text });
        const result = run(root, "init");
        expect(result.code).toBe(1);
        expect(result.stderr).toMatch(/not plain JSON/);
        expect(readFileSync(join(root, ".vscode/mcp.json"), "utf8")).toBe(text);
        expect(existsSync(join(root, ".mcp.json"))).toBe(false);
    });
});

describe("brio-mcp doctor", () => {
    it("passes with core in range, from a subfolder too", () => {
        const root = createProject("installed", { "src/main.js": "" });
        const { code, stdout } = run(join(root, "src"), "doctor");
        expect(code).toBe(0);
        expect(stdout).toContain(`Project: ${root}`);
        expect(stdout).toContain("npx brio-mcp init");
        run(root, "init");
        expect(run(root, "doctor").stdout).toContain("Agent client: configured");
    });

    it("fails with core missing or out of range", () => {
        expect(run(createProject("missing"), "doctor")).toMatchObject({ code: 1 });
        const { code, stdout } = run(createProject({ version: "0.3.0" }), "doctor");
        expect(code).toBe(1);
        expect(stdout).toMatch(/fail {2}@brio-js\/core: .*0\.3\.0/);
    });
});

describe("brio-mcp", () => {
    it("reports its version and rejects unknown commands", () => {
        const root = createProject("missing");
        expect(run(root, "--version").stdout.trim()).toBe(BRIO_MCP_VERSION);
        const result = run(root, "nope");
        expect(result.code).toBe(2);
        expect(result.stderr).toMatch(/Unknown command: nope/);
        expect(run(root, "--nope").code).toBe(2);
    });

    it("has the versions of package.json", () => {
        const manifest = read(import.meta.dirname, "..", "package.json");
        expect(manifest).toMatchObject({
            version: BRIO_MCP_VERSION,
            peerDependencies: { "@brio-js/core": `>=${CORE_RANGE.min} <${CORE_RANGE.below}` },
        });
    });

    it("orders versions", () => {
        const ordered = [
            "0.4.0-next.2",
            "0.4.0-next.10",
            "0.4.0",
            "0.4.1-next.1",
            "0.10.0",
            "1.0.0",
        ];
        expect([...ordered].reverse().sort(compareVersions)).toEqual(ordered);
    });
});
