# Plugins

Shapit supports custom JavaScript plugins to extend its rule system.

Plugins allow developers to define their own rule types without modifying the Shapit core.

## Plugin structure

A plugin is a JavaScript module that exports a definition containing a unique name and one or more rules.

```javascript
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const exec = promisify(execFile)

export default {
  name: 'git',
  rules: {
    'has-tag': {
      validate({ pattern }) {
        if (typeof pattern !== 'string' || !pattern) {
          return '"pattern" must be a non-empty string'
        }
      },

      async audit({ pattern }, { cwd }) {
        const tags = await git(cwd, ['tag', '--list'])
        const matchingTags = tags
          ? tags.split('\n').filter((tag) => new RegExp(pattern).test(tag))
          : []

        return {
          valid: matchingTags.length > 0,
          message: matchingTags.length
            ? `Matching tags found: ${matchingTags.join(', ')}`
            : `No tag matching "${pattern}" found`,
        }
      },
    },
  },
}
```

Each rule provides:

- `validate` (optional): Checks rule parameters and returns an error message if they are invalid.
- `audit` (required): Executes the validation and returns `{ valid, message }`.

Both functions can be asynchronous. The `audit` function receives the rule parameters and an execution context containing `cwd`, the project directory.

The default export accepts only `name` and `rules`, and each rule only `validate` and `audit`.

## Rule naming

Custom rule types follow the `<plugin-name>/<rule-name>` convention.

For example, the `has-tag` rule from the `git` plugin is referenced as `git/has-tag`.

Plugin and rule name may only contain lowercase letters, digits and `-`, and cannot start with `-`. Two plugins cannot share the same name.

## Configuration

Declare plugins in the `plugins` section of `shapit.yml`. Paths are resolved relative to the project directory, and a plugin located outside the project is rejected.

```yaml
version: 1

plugins:
  - ./plugins/git.plugin.js

rules:
  - id: release-tag
    type: git/has-tag
    parameters:
      pattern: '^v\d+\.\d+\.\d+$'
```

Multiple plugins and rules can be registered in the same configuration.

## Execution

Plugins must be explicitly enabled when running an audit:

```bash
npx @bloup/shapit audit --allow-plugins
```

> [!WARNING]
> Loading a plugin executes its JavaScript code. Only register plugins from sources you trust.

> [!NOTE]
> The built-in rules reject paths outside the project. The protection does not apply to plugin code: a plugin that reads paths from its parameters must check them itself.

## Limitations

Plugins currently support `.js`, `.mjs` and `.cjs` files and must use a default export.

The plugin API may change before v1.0.0.
