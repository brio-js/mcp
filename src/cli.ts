#!/usr/bin/env node
import { parseArgs } from "node:util";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { diagnose } from "./doctor.js";
import { writeClientConfigs } from "./init.js";
import { findProjectRoot, ProjectError, resolveCore } from "./project/project.js";
import { buildServer } from "./server/server.js";
import { BRIO_MCP_VERSION } from "./version.js";

const HELP = `brio-mcp ${BRIO_MCP_VERSION}: Model Context Protocol server of BrioJS

Usage:
  brio-mcp           Serve the project over stdio (agent clients run this)
  brio-mcp init      Add the server to the agent clients of the project
  brio-mcp doctor    Check Node.js, the project and its @brio-js/core

Options:
  --project <folder>  The game project (default: the nearest package.json from the current folder)
  --force             init: replace an existing "brio" server entry
  --version, --help`;

/** Runs a command and returns the exit code. In server mode, stdout belongs to the protocol: messages go to stderr. */
function main(argv: string[]): number {
    const { values, positionals } = parseArgs({
        args: argv,
        allowPositionals: true,
        options: {
            project: { type: "string" },
            force: { type: "boolean", default: false },
            version: { type: "boolean", short: "v" },
            help: { type: "boolean", short: "h" },
        },
    });
    const start = values.project ?? process.cwd();
    const [command = "serve", ...rest] = positionals;
    if (values.help || values.version) {
        console.log(values.help ? HELP : BRIO_MCP_VERSION);
        return 0;
    }
    if (rest.length > 0) throw new Error(`Unexpected argument: ${rest[0]}`);
    switch (command) {
        case "serve": {
            const root = findProjectRoot(start);
            const core = resolveCore(root);
            serveStdio(() => buildServer(root), {
                onerror: (error) => console.error(`brio-mcp: ${error.message}`),
            });
            console.error(
                `brio-mcp ${BRIO_MCP_VERSION}: serving ${root} (@brio-js/core ${core.version})`,
            );
            return 0;
        }
        case "init": {
            const { lines, complete } = writeClientConfigs(findProjectRoot(start), values.force);
            console.log(lines.join("\n"));
            return complete ? 0 : 1;
        }
        case "doctor": {
            const { lines, healthy } = diagnose(start);
            console.log(lines.join("\n"));
            return healthy ? 0 : 1;
        }
        default:
            throw new Error(`Unknown command: ${command}`);
    }
}

try {
    process.exitCode = main(process.argv.slice(2));
} catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(error instanceof ProjectError ? message : `${message}\n\n${HELP}`);
    process.exitCode = error instanceof ProjectError ? 1 : 2;
}
