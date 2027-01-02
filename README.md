<div align="center">
  <img
    src="https://raw.githubusercontent.com/AssilemSDN/shapit/main/docs/images/shapit.png"
    alt="Shapit banner"
    width="900"
  />

  <h1>Shapit</h1>

**Turn your project conventions into automated checks.**

Write rules in YAML, generate them from your project, and extend them with plugins.

  <p>
    <a href="https://www.npmjs.com/package/@bloup/shapit"><img src="https://img.shields.io/npm/v/@bloup/shapit" alt="npm version" /></a>
    <a href="https://github.com/AssilemSDN/shapit/actions/workflows/ci.yml"><img src="https://github.com/AssilemSDN/shapit/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI" /></a>
    <a href="https://codecov.io/github/AssilemSDN/shapit"><img src="https://codecov.io/github/AssilemSDN/shapit/graph/badge.svg?token=IBG74CEDTK" alt="codecov" /></a>
    <img src="https://img.shields.io/badge/Node.js-%3E%3D22.12-339933?logo=node.js&logoColor=white" alt="Node.js requirement" />
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT License" /></a>
  </p>
</div>

## What is Shapit?

Every project has conventions, often scattered across documentation, onboarding guides and code reviews. Shapit turns them into rules you can run.

It audits files and directories, so your project can be written in any language. Shapit itself runs on Node.js, and plugins are written in JavaScript.

```yaml
version: 1

rules:
  # One rule, checked for every directory in services/
  - id: service-docs
    type: structure
    source:
      type: directory
      path: services
      kind: directory
      as: service
    parameters:
      path: 'services/{{ service }}/README.md'
      kind: file
```

> [!WARNING]
> Shapit is under active development. Its configuration format and public API may change before v1.0.0.

![Shapit audit demo](https://raw.githubusercontent.com/AssilemSDN/shapit/refs/heads/main/docs/images/demo-audit.gif)

## Why Shapit?

- **Declarative configuration:** Describe what you expect in YAML instead of writing a script for every check.
- **Multiple built-in rules:** Use built-in rules to audit project structure and file content.
- **Dynamic rules:** Generate multiple rule instances from external data sources.
- **Extensible plugins:** Add your own rule types when the built-in ones are not enough.
- **CI-ready:** Use predictable exit codes to integrate audits into automated workflows.
- **CLI & API:** Run audits in a terminal, in CI or from Node.js code.

## Quick start

Shapit requires Node.js 22.12.0 or later. Your project does not need a `package.json`.

```bash
# Create a minimal starter shapit.yml
npx @bloup/shapit init

# Run the audit
npx @bloup/shapit audit
```

You can then add your own rules in the generated `shapit.yml`.

For example, to require a README with an installation section and no leftover TODO:

```yaml
version: 1

rules:
  - id: readme
    type: structure
    parameters:
      path: README.md
      kind: file

  - id: readme-content
    type: content
    parameters:
      path: README.md
      contains: 'Installation'
      not_contains: 'TODO'
```

Example output:

```text
✔ readme: Matching file found: "README.md"
× readme-content: Expected content found: "Installation"; Forbidden content found: "TODO" in "README.md"
i Audit summary: 1 passed, 1 failed (2 total).
× project audit failed.
```

Shapit returns a non-zero exit code when an audit finds violations, making it suitable for automated workflows.

## Built-in rules

Shapit currently provides the following rule types:

| Rule                                            | Description                                                             |
| ----------------------------------------------- | ----------------------------------------------------------------------- |
| [`structure`](./docs/guides/rules/structure.md) | Check required and forbidden files, directories, and path alternatives. |
| [`content`](./docs/guides/rules/content.md)     | Check required and forbidden text within files.                         |

> [!NOTE]
> The `structure` rule supports exact paths and brace alternatives, but not glob patterns.

See the [Available rules documentation](./docs/guides/rules.md) for an overview of supported rule types and their capabilities.

## Dynamic rules

Shapit supports external data sources to generate multiple instances of a rule dynamically.

A source creates one rule instance per value. This allows you to define reusable rules without manually listing every item to audit. Two types are available:

- **Directory:** one instance per directory entry, as in the example at the top.
- **JSON:** one instance per value selected with JSONPath.

For example, the following rule checks that each module listed in `modules.json` has a directory:

```yaml
# modules.json: { "modules": ["auth", "billing"] }
version: 1

rules:
  - id: declared-modules
    type: structure
    source:
      type: json
      file: modules.json
      select: '$.modules[*]'
      as: module
    parameters:
      path: 'modules/{{ module }}'
      kind: directory
```

```text
i declared-modules (2 instances)
  √ #0: Matching directory found: "modules/auth"
  √ #1: Matching directory found: "modules/billing"
i Audit summary: 2 passed, 0 failed (2 total).
√ project audit completed successfully.
```

See the [Sources guide](./docs/guides/sources.md).

## Plugins

A plugin is a local JavaScript module that adds rule types. This one limits the length of a file, whatever its language.

`plugins/files.mjs`:

```javascript
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export default {
  name: 'files',
  rules: {
    'max-lines': {
      validate({ path, max }) {
        if (typeof path !== 'string' || !Number.isInteger(max)) {
          return '"path" must be a string and "max" an integer'
        }
      },

      async audit({ path, max }, { cwd }) {
        try {
          const content = await readFile(join(cwd, path), 'utf8')
          const lines = content.trimEnd().split('\n').length

          return {
            valid: lines <= max,
            message: `"${path}" has ${lines} lines (max ${max})`,
          }
        } catch {
          return { valid: false, message: `Unable to read "${path}"` }
        }
      },
    },
  },
}
```

`shapit.yml`:

```yaml
version: 1

plugins:
  - ./plugins/files.mjs

rules:
  - id: short-readme
    type: files/max-lines
    parameters:
      path: README.md
      max: 300
```

Each plugin can define several rules, and you can register several plugins.

Plugins are not executed by default. Review them, then allow them explicitly:

```bash
npx @bloup/shapit audit --allow-plugins
```

> [!WARNING]
> Loading a plugin executes its JavaScript code. Only enable plugins from sources you trust.

## CLI

```text
shapit <command> [options]
```

### Commands

```bash
# Generate a starter configuration
npx @bloup/shapit init

# Generate in another project directory
npx @bloup/shapit init ../my-project

# Use a custom configuration filename
npx @bloup/shapit init --config custom-shapit.yml

# Audit the current directory
npx @bloup/shapit audit

# Audit another project
npx @bloup/shapit audit ../my-project

# Use a custom configuration
npx @bloup/shapit audit --config config/shapit.yml

# Enable debug logging
npx @bloup/shapit --debug audit
```

To get the shorter `shapit` command, install it globally with `npm install -g @bloup/shapit`.

| Exit code | Meaning                          |
| --------- | -------------------------------- |
| `0`       | Command succeeded                |
| `1`       | Audit completed with violations  |
| `2`       | Configuration or execution error |

## CI integration

With GitHub Actions:

```yaml
- uses: actions/checkout@v7
- uses: actions/setup-node@v7
  with:
    node-version: 22.12.0
- run: npx @bloup/shapit audit --allow-plugins
```

With GitLab CI:

```yaml
shapit:
  image: node:22.12.0
  script:
    - npx @bloup/shapit audit --allow-plugins
```

Add `--allow-plugins` if your configuration uses plugins.

## Programmatic API

Shapit can also be used directly from JavaScript or TypeScript applications, without invoking the CLI.

```javascript
import { loadConfig, audit } from '@bloup/shapit'

const { config, warnings } = await loadConfig('./shapit.yml')
const results = await audit(config, { cwd: process.cwd() })

const failed = results.filter((result) => !result.valid)

console.log({
  total: results.length,
  passed: results.length - failed.length,
  failed: failed.length,
  warnings,
})
```

This allows you to integrate Shapit into custom scripts, development tools or Node.js applications.

See the [Programmatic API documentation](./docs/guides/api.md) for available exports, result types and error handling.

## Use cases

Shapit can help teams enforce conventions across many types of repositories:

- **Node.js packages:** verify expected files and package conventions.
- **Monorepos:** check that packages follow a consistent structure.
- **Documentation:** enforce required sections and prevent unwanted content.
- **Project templates:** ensure generated projects follow your team's standards.
- **CI pipelines:** automatically detect convention violations before merging changes.
- **Custom workflows:** implement specialized checks with JavaScript plugins.

## Documentation

Explore the Shapit documentation for more details.

- [Usage & CLI](./docs/guides/usage.md)
- [Configuration](./docs/guides/configuration.md)
- [API](./docs/guides/api.md)
- [Rules](./docs/guides/rules.md)
- [Sources](./docs/guides/sources.md)

## License

Shapit is released under the [MIT License](./LICENSE).

---

<div align="center">

[npm package](https://www.npmjs.com/package/@bloup/shapit) · [GitHub repository](https://github.com/AssilemSDN/shapit)

</div>
