# Configuration

Shapit uses a YAML file (`shapit.yml` by default) to define project standards.

```yaml
version: 1

rules:
  - id: readme
    type: structure
    description: A README file must exist
    parameters:
      path: README.{md,txt}
      kind: file
```

## Properties

| Property  | Required | Description                                                                             |
| --------- | -------- | --------------------------------------------------------------------------------------- |
| `version` | No       | Configuration version. Defaults to `1` with a warning. Only `1` is currently supported. |
| `rules`   | Yes      | List of rule definitions.                                                               |

### Rule properties

| Property      | Required | Description                                                                        |
| ------------- | -------- | ---------------------------------------------------------------------------------- |
| `id`          | Yes      | Unique, non-empty identifier. Cannot contain `#`.                                  |
| `type`        | Yes      | Rule type. See [Available rules](./rules.md) for the list of supported rule types. |
| `description` | No       | Human-readable description.                                                        |
| `source`      | No       | [Source](./sources.md) for dynamic rules (`json` or `directory`).                  |
| `parameters`  | Depends  | Rule-specific parameters.                                                          |

Unknown properties are rejected.

## Dynamic rules

A rule with a [`source`](./sources.md) generates one instance per selected value.

```yaml
- id: package-files
  type: structure
  source:
    type: json
    file: package.json
    select: '$.files[*]'
    as: publishedPath
  parameters:
    path: '{{ publishedPath }}'
    must: exist
```

Each selected value replaces `{{ publishedPath }}` in the rule parameters.

Values can also come from the entries of a directory:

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

Here, one instance is created per subdirectory of `src/rules`, and `{{ rule }}` is replaced by its name.

### Placeholders

Placeholders use `{{ name }}` syntax and must be quoted in YAML.

- Supported in strings, including nested parameters.
- Standalone placeholders preserve the value type; embedded placeholders produce strings.
- Unknown variables and malformed expressions cause errors.

A selected value can be a scalar, an object or an array, but each placeholder must resolve to a string, number or boolean (use dot notation to reach an object property, e.g. `{{ source.name }}`). Values from a `directory` source are always strings (entry names).

They are only interpolated in rules that define a `source`. Without one, `{{ name }}` is kept as literal text.

### Instances

Each instance receives an identifier such as `package-files#0`, `package-files#1`, etc. The `#` character is reserved for this purpose.

An empty selection fails the rule without interrupting the audit.

See [Sources](./sources.md) ([JSON](./sources/json.md), [directory](./sources/directory.md)) and [dynamic rule output](./usage.md#audit-output) for details.
