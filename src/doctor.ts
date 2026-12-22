import { hasClientConfig } from "./init.js";
import { findProjectRoot, resolveCore } from "./project/project.js";

const MINIMUM_NODE = 20;

export interface DoctorResult {
    lines: string[];
    healthy: boolean;
}

/** Checks what the server needs: the Node.js version, the project, core in range, and the client configuration. */
export function diagnose(start: string): DoctorResult {
    const lines: string[] = [];
    let healthy = true;
    const check = (label: string, run: () => string): void => {
        try {
            lines.push(`ok    ${label}: ${run()}`);
        } catch (error) {
            healthy = false;
            lines.push(`fail  ${label}: ${error instanceof Error ? error.message : String(error)}`);
        }
    };
    check("Node.js", () => {
        const { node } = process.versions;
        if (Number(node.split(".")[0]) < MINIMUM_NODE)
            throw new Error(`${node} is too old; brio-mcp needs ${MINIMUM_NODE} or newer.`);
        return node;
    });
    let root: string | undefined;
    check("Project", () => (root = findProjectRoot(start)));
    if (root !== undefined) {
        const folder = root;
        check("@brio-js/core", () => {
            const { version, path } = resolveCore(folder);
            return `${version} (${path})`;
        });
        lines.push(
            hasClientConfig(folder)
                ? "ok    Agent client: configured"
                : "note  Agent client: no configuration found. Run: npx brio-mcp init",
        );
    }
    return { lines, healthy };
}
