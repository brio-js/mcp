# @brio-js/mcp

The [Model Context Protocol](https://modelcontextprotocol.io) server of
[BrioJS](https://github.com/brio-js/brio-js). It connects an agent to a game project that uses `@brio-js/core`, and
always reports on the copy of the engine that project has installed.

Status: **beta**, not on npm yet. Today it has one tool, `brio_project_info`: engine version, dependencies and entry points
of the project. Documentation search, running games, scene editing and screenshots come next; the order is in
[`docs/PLAN.md`](https://github.com/brio-js/mcp/blob/main/docs/PLAN.md).

## Set up

Needs Node.js 20 or newer and a project with `@brio-js/core` 0.4.0 or newer. Once the first version is published:

```sh
npm install --save-dev @brio-js/mcp
npx brio-mcp init
```

`init` adds a `brio` server to `.mcp.json`, and to `.cursor/mcp.json` and `.vscode/mcp.json` when the project has those
folders. It keeps everything else in those files, prints each one it touches and never replaces another `brio` entry
unless you pass `--force`. Restart the agent client afterwards.

If something does not work, `npx brio-mcp doctor` checks Node.js, the project and the engine version.

For another client, register this stdio server by hand:

```json
{ "command": "npx", "args": ["--no-install", "brio-mcp", "--project", "/path/to/the/game"] }
```

## Commands

| Command | What it does |
| --- | --- |
| `brio-mcp` | Serves the project over stdio; agent clients run it |
| `brio-mcp init [--force]` | Registers the server in the agent clients of the project |
| `brio-mcp doctor` | Checks what the server needs |

All of them take `--project <folder>`; without it, the project is the nearest `package.json` from the current folder.

The server only reads the project. It is a development tool: no part of it ends up in the build of a game.

## Develop

```sh
npm install
npm run check   # type check, build and tests
```

The tests start the built command and talk to it with the client of the MCP SDK, in the current protocol revision and in
the previous one. [`docs/PLAN.md`](https://github.com/brio-js/mcp/blob/main/docs/PLAN.md) holds the work packages.

## License

[MIT](https://github.com/brio-js/mcp/blob/main/LICENSE.txt)
