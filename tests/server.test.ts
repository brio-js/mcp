import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { describe, expect, it } from "vitest";
import { BRIO_MCP_VERSION } from "../src/version.js";
import { CLI, createProject, run } from "./fixture.js";

const PAGE =
    '<script type="importmap">{}</script>\n<script type="module" src="./src/game.js"></script>';

async function connect(root: string, mode: "auto" | "legacy"): Promise<Client> {
    const client = new Client({ name: "test", version: "1.0.0" }, { versionNegotiation: { mode } });
    await client.connect(
        new StdioClientTransport({
            command: process.execPath,
            args: [CLI],
            cwd: root,
            stderr: "ignore",
        }),
    );
    return client;
}

describe("brio-mcp over stdio", () => {
    it("answers server/discover in a project with core installed", async () => {
        const client = await connect(createProject("installed"), "auto");
        try {
            expect(client.getNegotiatedProtocolVersion()).toBe("2026-07-28");
            const discovered = await client.discover();
            expect(discovered.supportedVersions).toContain("2026-07-28");
            expect(discovered.capabilities.tools).toBeDefined();
            expect(client.getServerVersion()).toMatchObject({
                name: "brio-mcp",
                version: BRIO_MCP_VERSION,
            });
        } finally {
            await client.close();
        }
    });

    // Clients of the 2025 protocol revisions open with `initialize`
    it.each(["auto", "legacy"] as const)(
        "answers brio_project_info to a client in %s mode",
        async (mode) => {
            const root = createProject("installed", {
                "index.html": PAGE,
                "src/game.js": "",
                "src/main.ts": "",
            });
            const core: unknown = JSON.parse(
                readFileSync(join(root, "node_modules/@brio-js/core/package.json"), "utf8"),
            );
            const client = await connect(root, mode);
            try {
                const { tools } = await client.listTools();
                expect(tools.map(({ name }) => name)).toEqual(["brio_project_info"]);
                expect(tools[0].annotations?.readOnlyHint).toBe(true);
                const result = await client.callTool({ name: "brio_project_info", arguments: {} });
                const version: unknown =
                    typeof core === "object" && core !== null
                        ? Reflect.get(core, "version")
                        : undefined;
                expect(result.isError).not.toBe(true);
                expect(result.structuredContent).toMatchObject({
                    root,
                    name: "fixture-game",
                    core: { version },
                    mcp: { version: BRIO_MCP_VERSION },
                    packages: [
                        { name: "@brio-js/core", declared: "^0.4.0", installed: version },
                        { name: "not-installed", declared: "1.0.0", installed: null },
                    ],
                    entryPoints: [
                        { path: "src/game.js", page: "index.html" },
                        { path: "src/main.ts", page: null },
                    ],
                });
            } finally {
                await client.close();
            }
        },
    );
});

describe("a project the server cannot work with", () => {
    it("exits naming the fix when core is missing", () => {
        const { code, stdout, stderr } = run(createProject("missing"));
        expect([code, stdout]).toEqual([1, ""]);
        expect(stderr).toMatch(/found no @brio-js\/core installed .*npm install @brio-js\/core/);
    });

    it.each([
        ["0.3.0", "npm install @brio-js/core@latest"],
        ["0.4.0-next.1", "npm install @brio-js/core@latest"],
        ["1.0.0", "npm install --save-dev @brio-js/mcp@latest"],
    ])("exits naming both versions and the fix with core %s", (version, fix) => {
        const { code, stdout, stderr } = run(createProject({ version }));
        expect([code, stdout]).toEqual([1, ""]);
        expect(stderr).toContain(`@brio-js/mcp ${BRIO_MCP_VERSION}`);
        expect(stderr).toContain(`@brio-js/core ${version}.`);
        expect(stderr).toContain(fix);
    });

    it("accepts a prerelease of a version in range", () => {
        expect(run(createProject({ version: "0.4.1-next.12" })).stderr).toContain("serving");
    });
});
