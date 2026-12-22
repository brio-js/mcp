/** Version of this package. A test keeps it equal to `package.json`. */
export const BRIO_MCP_VERSION = "0.1.0-beta.0";

/** The `@brio-js/core` versions this package works with: `min` included, `below` excluded. Equal to the peer range. */
export const CORE_RANGE = { min: "0.4.0", below: "1.0.0" } as const;

/** Orders two `x.y.z[-prerelease]` versions; a prerelease comes before its release. */
export function compareVersions(a: string, b: string): number {
    const parse = (version: string): { numbers: number[]; pre: string } => {
        const [release, ...pre] = version.split("+")[0].split("-");
        return { numbers: release.split(".").map(Number), pre: pre.join("-") };
    };
    const [left, right] = [parse(a), parse(b)];
    for (let i = 0; i < 3; i++) {
        const difference = (left.numbers[i] ?? 0) - (right.numbers[i] ?? 0);
        if (difference !== 0) return difference;
    }
    if (left.pre === right.pre) return 0;
    if (left.pre === "") return 1;
    if (right.pre === "") return -1;
    return left.pre.localeCompare(right.pre, "en", { numeric: true });
}

/** What is wrong with the installed core version and how to fix it, or `undefined` when it is in range. */
export function coreVersionProblem(core: string): string | undefined {
    const pair = `@brio-js/mcp ${BRIO_MCP_VERSION} works with @brio-js/core >=${CORE_RANGE.min} <${CORE_RANGE.below}, but this project has @brio-js/core ${core}.`;
    if (compareVersions(core, CORE_RANGE.min) < 0)
        return `${pair} Run: npm install @brio-js/core@latest`;
    if (compareVersions(core, CORE_RANGE.below) >= 0)
        return `${pair} Run: npm install --save-dev @brio-js/mcp@latest`;
    return undefined;
}
