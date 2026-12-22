import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { inspectProject } from "../project/project.js";
import { BRIO_MCP_VERSION } from "../version.js";

const projectInfoSchema = z.object({
    root: z.string().describe("Absolute path of the project"),
    name: z.string().nullable(),
    core: z
        .object({ version: z.string(), path: z.string() })
        .describe("The copy of @brio-js/core the game uses"),
    mcp: z.object({ version: z.string() }),
    node: z.string().describe("Node.js version the server runs on"),
    packages: z
        .array(
            z.object({ name: z.string(), declared: z.string(), installed: z.string().nullable() }),
        )
        .describe("Dependencies of package.json; installed is null when the package is missing"),
    entryPoints: z
        .array(z.object({ path: z.string(), page: z.string().nullable() }))
        .describe("Modules that start the game, with the HTML page that loads each one"),
});

/**
 * Creates the server for one project. The SDK may call this once per connection or request, so nothing that outlives a
 * request may be stored in it.
 */
export function buildServer(root: string): McpServer {
    const server = new McpServer({ name: "brio-mcp", title: "BrioJS", version: BRIO_MCP_VERSION });
    server.registerTool(
        "brio_project_info",
        {
            title: "Project information",
            description:
                "Describes the BrioJS game project this server works on: root folder, installed version of @brio-js/core, dependencies with their installed versions, and the modules that start the game. Call it first, to know which engine version the code must target.",
            inputSchema: z.object({}),
            outputSchema: projectInfoSchema,
            annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
        },
        () => {
            const info = inspectProject(root);
            return {
                content: [{ type: "text", text: JSON.stringify(info, null, 2) }],
                structuredContent: { ...info },
            };
        },
    );
    return server;
}
