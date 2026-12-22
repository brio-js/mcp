import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ProjectError } from "./project/project.js";

/** Name of the server entry in the configuration of an agent client. */
const ENTRY = "brio";

interface ClientConfig {
    client: string;
    /** Configuration file, relative to the project root. */
    file: string;
    /** Object of the file that holds the servers. */
    key: "mcpServers" | "servers";
    /** The client is used in this project when this folder exists; `null` for the file every project gets. */
    detect: string | null;
    entry: Record<string, unknown>;
}

const command = { command: "npx", args: ["--no-install", "brio-mcp"] };
// These clients do not promise to start a server in the project folder, so its path is passed
const withFolder = { command: "npx", args: [...command.args, "--project", "${workspaceFolder}"] };

const CLIENTS: ClientConfig[] = [
    {
        client: "Claude Code and compatible clients",
        file: ".mcp.json",
        key: "mcpServers",
        detect: null,
        entry: command,
    },
    {
        client: "Cursor",
        file: ".cursor/mcp.json",
        key: "mcpServers",
        detect: ".cursor",
        entry: withFolder,
    },
    {
        client: "VS Code",
        file: ".vscode/mcp.json",
        key: "servers",
        detect: ".vscode",
        entry: { type: "stdio", ...withFolder },
    },
];

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readConfig(path: string): Record<string, unknown> {
    if (!existsSync(path)) return {};
    let value: unknown;
    try {
        value = JSON.parse(readFileSync(path, "utf8"));
    } catch {
        value = undefined;
    }
    if (!isRecord(value))
        throw new ProjectError(
            `${path} is not plain JSON, so it was left as it is. Add the "${ENTRY}" server by hand.`,
        );
    return value;
}

export interface InitResult {
    /** One line per configuration file, saying what happened to it. */
    lines: string[];
    /** `false` when a file has another entry with the same name, which only `force` replaces. */
    complete: boolean;
}

/** Adds the server to the configuration of the agent clients used in the project, keeping everything else in it. */
export function writeClientConfigs(root: string, force: boolean): InitResult {
    // Every file is read before the first one is written, so a broken file changes nothing
    const plans = CLIENTS.filter(
        ({ detect }) => detect === null || existsSync(join(root, detect)),
    ).map((config) => ({
        ...config,
        content: readConfig(join(root, config.file)),
    }));
    const result: InitResult = { lines: [], complete: true };
    for (const { client, file, key, entry, content } of plans) {
        const current = content[key];
        const servers = isRecord(current) ? current : {};
        if (JSON.stringify(servers[ENTRY]) === JSON.stringify(entry)) {
            result.lines.push(`unchanged  ${file} (${client})`);
            continue;
        }
        if (ENTRY in servers && !force) {
            result.lines.push(
                `skipped    ${file} (${client}): it has another "${ENTRY}" server; --force replaces it`,
            );
            result.complete = false;
            continue;
        }
        const path = join(root, file);
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(
            path,
            `${JSON.stringify({ ...content, [key]: { ...servers, [ENTRY]: entry } }, null, 4)}\n`,
        );
        result.lines.push(`written    ${file} (${client})`);
    }
    return result;
}

/** Whether a configuration file of the project already has the server. */
export function hasClientConfig(root: string): boolean {
    return CLIENTS.some(({ file, key }) => {
        try {
            const servers = readConfig(join(root, file))[key];
            return isRecord(servers) && ENTRY in servers;
        } catch {
            return false;
        }
    });
}
