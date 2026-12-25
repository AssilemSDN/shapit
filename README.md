<div align="center">
  <img
    src="https://raw.githubusercontent.com/AssilemSDN/shapit/main/docs/images/shapit.png"
    alt="Shapit banner"
    width="900"
  />
</div>

<br />

<div align="center">

[![CI](https://github.com/AssilemSDN/shapit/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AssilemSDN/shapit/actions/workflows/ci.yml)
[![codecov](https://codecov.io/github/AssilemSDN/shapit/graph/badge.svg?token=IBG74CEDTK)](https://codecov.io/github/AssilemSDN/shapit)
[![npm](https://img.shields.io/npm/v/@bloup/shapit)](https://www.npmjs.com/package/@bloup/shapit)
![Node.js](https://img.shields.io/badge/Node.js-22%20%7C%2024%20%7C%2026-339933?logo=node.js&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

</div>

# Shapit

> **Define your project's rules. Let Shapit check them.**

**Shapit** is a lightweight, declarative CLI for auditing projects against configurable standards.

Define your project conventions in YAML, run an audit, and get clear feedback on whether your project meets its requirements.

> [!WARNING]
> Shapit is under active development. Its configuration format and public API may change before v1.0.0.

![Shapit audit demo](https://raw.githubusercontent.com/AssilemSDN/shapit/refs/heads/main/docs/images/demo-audit.gif)

## Features

- **Declarative configuration** : Define project standards using simple YAML configuration files.
- **Structure validation** : Check required and forbidden files, directories, and path alternatives.
- **Content validation** : Check whether files contain required or forbidden text.
- **Dynamic rules** : Generate multiple rule instances from external data sources.
- **Plugin system** : Extend Shapit with local JavaScript plugins and custom rules.
- **Configuration initialization** : Generate a starter configuration with `shapit init`.
- **CLI & API** : Run audits from the terminal or programmatically.
- **CI-ready** : Use predictable exit codes to integrate audits into automated workflows.

## Quick start

### 1. Initialize Shapit

Initialize Shapit by running the following command in your project :

```bash
npx @bloup/shapit init
```

This creates a `shapit.yml` configuration file with a minimal template.

### 2. Define your rules

You can customize your project rules. For example, you can check both your project structure and file contents:

```yaml
version: 1

rules:
  - id: readme
    type: structure
    parameters:
      path: README.{md,txt}
      kind: file

  - id: readme-content
    type: content
    parameters:
      path: README.md
      contains: 'Installation'
      not_contains: 'TODO'
```

In this example, Shapit checks that:

- `README.md` exists and is a file.
- `README.md` contains `Installation`.
- `README.md` does not contain `TODO`.

### 3. Run an audit

Run Shapit without adding it to your project dependencies:

```bash
npx @bloup/shapit audit
```

Shapit evaluates your rules and reports any violations.

### Installation

You can run Shapit without adding it to your project dependencies using `npx`.

Alternatively, install it locally:

```bash
npm install -D @bloup/shapit
npx shapit audit
```

Or globally:

```bash
npm install -g @bloup/shapit
shapit audit
```

## Available rules

Shapit currently provides the following rule types:

| Rule                                            | Description                                                             |
| ----------------------------------------------- | ----------------------------------------------------------------------- |
| [`structure`](./docs/guides/rules/structure.md) | Check required and forbidden files, directories, and path alternatives. |
| [`content`](./docs/guides/rules/content.md)     | Check required and forbidden text within files.                         |

See the [Available rules documentation](./docs/guides/rules.md) for an overview of supported rule types and their capabilities.

## Dynamic rules

Shapit supports external data sources to generate multiple instances of a rule dynamically.

For example, the following rule checks files declared in `package.json`:

```yaml
- id: package-files
  type: structure
  source:
    type: json
    file: package.json
    select: '$.files[*]'
    as: file
  parameters:
    path: '{{ file }}'
    must: exist
```

Each selected value generates an independent instance of the rule.

This allows you to define reusable rules without manually listing every item to audit.

> [!NOTE]
> The `structure` rule supports exact paths and brace alternatives, but not glob patterns.

For more information, see the [Configuration documentation](./docs/guides/configuration.md).

## Plugins

Shapit can be extended with local JavaScript plugins. Plugins allow you to define custom rules alongside the built-in `structure` and `content` rules.

### 1. Create a plugin

Create `plugins/package-json.js`:

```javascript
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export default {
  name: 'package-json',
  // Local custom rules
  rules: {
    // Rule 1
    'has-script': {
      // Validate the rule parameters
      validate({ script }) {
        if (typeof script !== 'string' || !script.trim()) {
          return '"script" must be a non-empty string'
        }
      },
      // Audit the rule
      async audit({ script }, { cwd }) {
        let pkg
        try {
          const content = await readFile(join(cwd, 'package.json'), 'utf8')
          pkg = JSON.parse(content)
        } catch {
          return {
            valid: false,
            message: 'Unable to read package.json',
          }
        }
        const exists = typeof pkg.scripts?.[script] === 'string'
        return {
          valid: exists,
          message: exists ? `Script "${script}" exists` : `Missing npm script "${script}"`,
        }
      },
    },
  },
}
```

### 2.Register the plugin

Add the plugin to your `shapit.yml`:

```yaml
plugins:
  - ./plugins/package-json.js

rules:
  - id: custom-rule
    type: package-json/has-script
    description: Ensure the build script exists
    parameters:
      script: build
```

Each plugin can define multiple custom rules, and multiple plugins can be registered.

```yaml
plugins:
  - ./plugins/package-json.js
  - ./plugins/another-plugin.js
```

> [!WARNING]
> Loading a plugin imports and executes its JavaScript code. Only register plugins from trusted sources.

See the [Plugins documentation](./docs/guides/plugins.md) for more examples and details.

## CLI

```text
shapit <command> [options]
```

### Commands

```bash
# Generate a starter configuration
npx shapit init

# Generate in another project directory
npx shapit init ../my-project

# Use a custom configuration filename
npx shapit init --config custom-shapit.yml

# Audit the current directory
npx shapit audit

# Audit another project
npx shapit audit ../my-project

# Use a custom configuration
npx shapit audit --config config/shapit.yml

# Enable debug logging
npx shapit --debug audit
```

Without an installation, use `npx @bloup/shapit` instead.

| Exit code | Meaning                          |
| --------- | -------------------------------- |
| `0`       | Command succeeded                |
| `1`       | Audit completed with violations  |
| `2`       | Configuration or execution error |

## Documentation

Explore the Shapit documentation for more details.

### Getting started

- [Usage & CLI](./docs/guides/usage.md) : Learn how to use Shapit.
- [Configuration](./docs/guides/configuration.md) : Configure audits, rules, and data sources.

### Rules

- [Available rules](./docs/guides/rules.md) : Explore supported rule types.
- [Structure rule](./docs/guides/rules/structure.md) : Documentation for the `structure` built-in rule.
- [Content rule](./docs/guides/rules/content.md) : Documentation for the `content` built-in rule.

### Extending Shapit

- [Plugins](./docs/guides/plugins.md) : Extend Shapit with custom rules.

## License

Shapit is released under the [MIT License](./LICENSE).
