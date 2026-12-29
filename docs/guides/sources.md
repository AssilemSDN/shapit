# Sources

A source provides a list of values used to generate several instances of a [dynamic rule](./configuration.md#dynamic-rules). A rule with a `source` is run once per selected value.

```yaml
- id: rule-guides
  type: structure
  source:
    type: directory
    path: src/rules
    kind: directory
    as: rule
  parameters:
    path: 'docs/guides/rules/{{ rule }}.md'
    kind: file
```

## Available sources

| Source                                | Description                                          |
| ------------------------------------- | ---------------------------------------------------- |
| [`json`](./sources/json.md)           | Select values from a JSON file using JSONPath.       |
| [`directory`](./sources/directory.md) | List the files and/or subdirectories of a directory. |

## Common properties

| Property | Required | Description                                                                           |
| -------- | -------- | ------------------------------------------------------------------------------------- |
| `type`   | Yes      | Source type (`json` or `directory`).                                                  |
| `as`     | No       | Variable name used in placeholders. Defaults to `source`. Must be a valid identifier. |

Each source type adds its own properties. Unknown properties are rejected.

## Behavior

- Paths are relative to the project root and cannot escape it, including through symbolic links.
- Each selected value creates one rule instance (`ruleId#0`, `ruleId#1`, ...), in the order returned by the source.
- Values are injected with [placeholders](./configuration.md#placeholders) such as `{{ rule }}`.
- If a source selects no value, the rule fails without interrupting the audit.
- If a source cannot be read (missing file, invalid JSON, missing directory, path outside the project), the audit stops with a `PATH_OUTSIDE_BASE_DIRECTORY` error.
- A source read once is cached and shared by all rules using the same file or directory.

## Choosing a source

- Use [`json`](./sources/json.md) when the expected values are declared in a file, such as the `files` field of `package.json`.
- Use [`directory`](./sources/directory.md) when the expected values are the entries of a folder, such as one guide per rule in `src/rules`.
