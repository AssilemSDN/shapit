# Available rules

Shapit provides a set of rules to audit project structure and file contents.

Each rule can be configured independently and combined with other rules in a single configuration file.

## Rule types

### `structure`

Checks the existence and type of files and directories within a project.

**Capabilities:**

- Check required and forbidden paths.
- Validate file and directory types.
- Support alternative paths using brace expansion.

[Read the structure rule documentation](./rules/structure.md).

### `content`

Checks whether files contain required or forbidden text.

**Capabilities:**

- Require specific text to be present.
- Ensure specific text is absent.
- Combine multiple content assertions in a single rule.
- Normalize line endings before matching.

[Read the content rule documentation](./rules/content.md).

## Dynamic rules

Rules can be combined with external data sources to generate multiple rule instances dynamically.

See [Configuration](./configuration.md) and [Sources](./sources/json.md) for more information.
