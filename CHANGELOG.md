# Changelog

All notable changes to `@brio-js/mcp`. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
the versions follow [Semantic Versioning](https://semver.org).

## [Unreleased]

## [0.1.0-beta.1] - 2026-12-28

No change in the server: the tools and the commands are those of 0.1.0-beta.0.

### Changed

- New README, with a cover and the BrioJS family of repositories.
- The package description says what the server does today. It mentioned building, running and testing games, which are
  planned and not available yet.
- The links to the engine point to its new repository, `brio-js/core`.

## [0.1.0-beta.0] - 2026-12-24

### Added

- `brio-mcp`: a stdio server for MCP 2026-07-28, which also serves clients of the 2025 revisions.
- `brio_project_info`: root, installed version of `@brio-js/core`, dependencies and entry points of the project.
- `brio-mcp init`: registers the server in `.mcp.json`, Cursor and VS Code.
- `brio-mcp doctor`: checks Node.js, the project and the version of core.
- A project without core, or with one out of range, stops the server with a message that names both versions and the fix.

[Unreleased]: https://github.com/brio-js/mcp/compare/v0.1.0-beta.1...develop
[0.1.0-beta.1]: https://github.com/brio-js/mcp/compare/v0.1.0-beta.0...v0.1.0-beta.1
[0.1.0-beta.0]: https://github.com/brio-js/mcp/releases/tag/v0.1.0-beta.0
