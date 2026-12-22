# Identity

## 1. Purpose

`@brio-js/mcp` is the Model Context Protocol server of BrioJS: it lets agents read, build, run and test a game that uses
`@brio-js/core`. It is a first-class feature of the engine, kept out of core only for package size, so installing it must
stay one package and one `init` command.

## 2. Project Type

Node.js tool: an npm package with the command `brio-mcp`, and `@brio-js/core` as its peer dependency.

## 3. Audience and Maintainers

- **Users**: developers who author BrioJS games with an agent.
- **Maintainers**: Gustavo L. Gregorio (`glgreg`) and Lucas Bigliardi Vicente.
- **Review**: pull requests into `develop` and `main` on `github.com/brio-js/mcp`, gated by CI.

## 4. Lifecycle Stage

Active development. Started in this repository on 2026-12-22; not published yet.
