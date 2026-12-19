# Directory source

The `directory` source lists the entries of a directory. Each entry name creates an instance of a [dynamic rule](../configuration.md#dynamic-rules).

## Properties

| Property | Required | Description                                                    |
| -------- | -------- | -------------------------------------------------------------- |
| `type`   | Yes      | Must be `directory`.                                           |
| `path`   | Yes      | Directory path relative to the project root. Cannot escape it. |
| `kind`   | No       | Keep only `file` or `directory` entries. Defaults to both.     |
| `as`     | No       | Variable name for interpolation. Defaults to `source`.         |

Unknown properties are rejected.

## Selection

- Each value is the **name** of an entry (for example `content`), not its path.
- The listing is **not recursive**: only direct children are returned.
- Entries are sorted by name, so instances are always in the same order.
- Symbolic links, sockets and other special entries are **ignored**, whatever the `kind` filter.

| `kind`      | Selects               |
| ----------- | --------------------- |
| _(omitted)_ | Files and directories |
| `file`      | Files only            |
| `directory` | Directories only      |

An empty result fails the rule without interrupting the audit.

## Symbolic links

The directory itself may be a symbolic link, as long as its resolved path remains inside the project root.

| Symbolic link                          | Behavior                |
| -------------------------------------- | ----------------------- |
| Internal, pointing to a directory      | Allowed                 |
| External, pointing outside the project | Rejected                |
| Broken                                 | Source resolution error |

Symbolic links located inside the listed directory are not returned.

## Errors

| Situation                       | Result                            |
| ------------------------------- | --------------------------------- |
| Directory does not exist        | Source resolution error           |
| Path is a file, not a directory | Source resolution error           |
| Path escapes the project root   | Path outside base directory error |
| Directory cannot be read        | Source resolution error           |

## Examples

### One guide per rule

Check that every rule in `src/rules` has a guide:

```yaml
- id: rule-guides
  type: structure
  description: Every rule must have a guide in docs/guides/rules
  source:
    type: directory
    path: src/rules
    kind: directory
    as: rule
  parameters:
    path: 'docs/guides/rules/{{ rule }}.md'
    kind: file
```

### One file layout per rule

```yaml
- id: rule-layout
  type: structure
  source:
    type: directory
    path: src/rules
    kind: directory
    as: rule
  parameters:
    path: 'src/rules/{{ rule }}/{index,audit,schema,types}.ts'
    kind: file
```

### Check that each rule is registered

```yaml
- id: rule-registered
  type: content
  source:
    type: directory
    path: src/rules
    kind: directory
    as: rule
  parameters:
    path: src/rules/registry.ts
    contains: "'./{{ rule }}/index.js'"
```

## Limitations

Entry names are inserted as plain text into the rule parameters. A name containing `{`, `}` or `,` may be interpreted as a brace expression by the [structure rule](../rules/structure.md), and a name containing `{{` or `}}` is rejected as an invalid placeholder.
