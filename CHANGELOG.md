# Changelog

All notable changes to `@brio-js/mcp`. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
the versions follow [Semantic Versioning](https://semver.org).

## [Unreleased]

## [0.1.0-beta.0] - 2026-12-24

### Added

- `brio-mcp`: a stdio server for MCP 2026-07-28, which also serves clients of the 2025 revisions.
- `brio_project_info`: root, installed version of `@brio-js/core`, dependencies and entry points of the project.
- `brio-mcp init`: registers the server in `.mcp.json`, Cursor and VS Code.
- `brio-mcp doctor`: checks Node.js, the project and the version of core.
- A project without core, or with one out of range, stops the server with a message that names both versions and the fix.

[Unreleased]: https://github.com/brio-js/mcp/compare/v0.1.0-beta.0...develop
[0.1.0-beta.0]: https://github.com/brio-js/mcp/releases/tag/v0.1.0-beta.0
