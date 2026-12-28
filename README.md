<p align="center">
    <a href="https://github.com/brio-js/mcp"><img src="https://raw.githubusercontent.com/brio-js/.github/main/brand/covers/mcp.jpg" alt="Your agent, meet your game. A terminal where an agent asks which engine a game uses and brio_project_info answers." width="100%"></a>
</p>

<h1 align="center">@brio-js/mcp</h1>

<p align="center">
    <strong>The Model Context Protocol server of BrioJS: it connects AI agents to your game project.</strong>
</p>

<p align="center">
    <a href="https://www.npmjs.com/package/@brio-js/mcp"><img src="https://img.shields.io/npm/v/@brio-js/mcp/next?label=npm&labelColor=241c15&color=2f5c40" alt="npm version"></a>
    <a href="https://github.com/brio-js/mcp/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/brio-js/mcp/ci.yml?branch=main&label=CI&labelColor=241c15" alt="CI"></a>
    <a href="#status"><img src="https://img.shields.io/badge/status-beta-2f5c40?labelColor=241c15" alt="Status: beta"></a>
    <a href="https://github.com/brio-js/mcp/blob/main/LICENSE.txt"><img src="https://img.shields.io/badge/license-MIT-2f5c40?labelColor=241c15" alt="License: MIT"></a>
</p>

<p align="center">
    <a href="#set-up"><strong>Set up</strong></a> ·
    <a href="#commands"><strong>Commands</strong></a> ·
    <a href="https://github.com/brio-js/mcp/blob/main/docs/PLAN.md"><strong>Plan</strong></a> ·
    <a href="https://github.com/brio-js/mcp/blob/main/CHANGELOG.md"><strong>Changelog</strong></a>
</p>

---

The [Model Context Protocol](https://modelcontextprotocol.io) server of
[BrioJS](https://github.com/brio-js/core). It connects an agent to a game project that uses `@brio-js/core`, and
always reports on the copy of the engine that project has installed.

## Status

**Beta** (npm dist-tag `next`). Today it has one tool, `brio_project_info`: engine version, dependencies and entry points
of the project. Documentation search, running games, scene editing and screenshots come next; the order is in
[`docs/PLAN.md`](https://github.com/brio-js/mcp/blob/main/docs/PLAN.md).

## Set up

Needs Node.js 20 or newer and a project with `@brio-js/core` 0.4.0 or newer:

```sh
npm install --save-dev @brio-js/mcp@next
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

## The BrioJS family

| Repository | What it is |
| --- | --- |
| [![core](https://img.shields.io/badge/core-f19a32?style=flat-square)](https://github.com/brio-js/core) | The engine: 2D, 3D, ECS, WebGL2, audio, input and save states |
| [![xr](https://img.shields.io/badge/xr-b8436b?style=flat-square)](https://github.com/brio-js/xr) | Virtual reality through WebXR |
| [![mcp](https://img.shields.io/badge/mcp-2f5c40?style=flat-square)](https://github.com/brio-js/mcp) | **The Model Context Protocol server, which connects AI agents to a game** (you are here) |
| [![playground](https://img.shields.io/badge/playground-2c7a7b?style=flat-square)](https://github.com/brio-js/playground) | The IDE in the browser, the player and the demo games |
| [![website](https://img.shields.io/badge/website-dc5a2a?style=flat-square)](https://github.com/brio-js/website) | The landing page |
| [![benchmark](https://img.shields.io/badge/benchmark-7a4fa3?style=flat-square)](https://github.com/brio-js/benchmark) | Brio Bench: real game scenes, measured on your GPU |
| [![.github](https://img.shields.io/badge/.github-7c6b5a?style=flat-square)](https://github.com/brio-js/.github) | Shared workflows, templates and brand |

## License

[MIT](https://github.com/brio-js/mcp/blob/main/LICENSE.txt)
