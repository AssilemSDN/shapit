# `content` rule

The `content` rule checks whether a file contains required or forbidden text.

## Parameters

| Parameter      | Required    | Default | Description                |
| -------------- | ----------- | ------- | -------------------------- |
| `path`         | Yes         | —       | File to inspect.           |
| `contains`     | One of both | —       | Text that must be present. |
| `not_contains` | One of both | —       | Text that must be absent.  |

At least one of `contains` or `not_contains` must be provided. Unknown parameters are rejected. When both are specified, both conditions must pass.

Matching is case-sensitive and uses substring comparison. Regular expressions, wildcards and whole-word matching are not supported. Line endings (`CRLF` and `CR`) are normalized to `LF` before comparison.

Numbers and booleans are converted to text before matching. YAML parses `1.0` as `1`, so quote values where the exact spelling matters, such as versions: `contains: '1.0'`.

## Examples

```yaml
- id: readme-content
  type: content
  parameters:
    path: README.md
    contains: 'Installation'
    not_contains: 'TODO'
```

## Dynamic usage

The `path`, `contains` and `not_contains` parameters support [placeholders](../configuration.md#placeholders) with a [source](../sources/json.md).

```yaml
- id: license-matches-package
  type: content
  description: LICENSE must match the license declared in package.json
  source:
    type: json
    file: package.json
    select: '$.license'
    as: license
  parameters:
    path: LICENSE
    contains: '{{ license }}'
```

Each generated instance checks the file against the selected value.

## Path resolution

Paths are resolved relative to the audited project root, regardless of the configuration file's location.

- Relative and absolute paths within the project are allowed.
- Paths resolving outside the project are rejected.
- The target must be a regular file.
- Missing files and directories do not satisfy the rule.

## Result messages

| Outcome | Example                                                   |
| ------- | --------------------------------------------------------- |
| Pass    | `Expected content found: "version" in "package.json"`     |
| Pass    | `Forbidden content not found: "TODO" in "README.md"`      |
| Fail    | `Expected content not found: "version" in "package.json"` |
| Fail    | `Forbidden content found: "TODO" in "README.md"`          |

When both conditions are configured, the result reports successful and failed assertions. The rule passes only when all conditions are satisfied.
