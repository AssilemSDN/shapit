# Usage

Learn how to initialize shapit configuration, run audits, and integrate Shapit into CI pipelines.

- [Configuration](./configuration.md) — Configuration format and dynamic rules
- [Rules](./rules.md) — Available rule types
- [Sources](./sources/json.md) — Data sources for dynamic rules
- [Programmatic API](./api.md)

> The examples use `npx shapit`, which requires a local install (`npm install -D @bloup/shapit`) or a global install (`npm install -g @bloup/shapit`). Without an install, use `npx @bloup/shapit` instead.

## Initialize a shapit starter configuration

![Shapit init demo](https://raw.githubusercontent.com/AssilemSDN/shapit/refs/heads/main/docs/images/demo-init.gif)

```bash
shapit init [project-dir] [options]
```

Generate a starter `shapit.yml` configuration file in the specified project directory.

By default, Shapit uses the current directory and asks for confirmation before creating the file.

```bash
# Current directory
npx shapit init

# Another project
npx shapit init ../my-project

# Custom configuration filename
npx shapit init --config custom-shapit.yml
```

Shapit never overwrites an existing configuration file. The target directory must already exist.

The generated configuration can be customized before running an audit.

### Init output

Shapit reports whether the configuration was created or the operation was cancelled.

```text
√ Create configuration file "/path/to/shapit.yml"? Yes
√ Created configuration file: "/path/to/shapit.yml"
```

```text
√ Create configuration file "/path/to/shapit.yml"? No
i Initialization cancelled.
```

### Init exit codes

| Code | Meaning                            |
| ---- | ---------------------------------- |
| `0`  | Configuration created or cancelled |
| `2`  | Initialization error               |

## Run an audit

![Shapit audit demo](https://raw.githubusercontent.com/AssilemSDN/shapit/refs/heads/main/docs/images/demo-audit.gif)

```bash
shapit audit [project-dir] [options]
```

By default, Shapit audits the current directory using its `shapit.yml` file.

```bash
# Current directory
npx shapit audit

# Another project
npx shapit audit ../my-project

# Custom configuration
npx shapit audit --config config/shapit.yml

# Both
npx shapit audit ../my-project --config .config/shapit.yml
```

The configuration file may be located outside the audited project. Rule paths always resolve relative to the project root.

### Audit output

Each rule reports its result. [Dynamic rules](./configuration.md#dynamic-rules) display their generated instances as a group.

```text
✔ license: Matching file found: "LICENSE"
ℹ package-files (2 instances)
  ✔ #0: Matching path found: "dist"
  ✔ #1: Matching path found: "bin"
ℹ Audit summary: 3 passed, 0 failed (3 total).
✔ project audit completed successfully.
```

The summary counts instances rather than rule definitions.

When a rule fails, the last line reports the failure instead.

```text
✔ source-directory: Matching directory found: "src"
× readme: None of the expected paths found: README.md, README.txt
✔ no-env: Expected paths are absent: .env
ℹ Audit summary: 2 passed, 1 failed (3 total).
× project audit failed.
```

### Audit exit codes

| Code | Meaning                                                                                                                                                                       |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `0`  | The audit completed and all rules passed.                                                                                                                                     |
| `1`  | The audit completed, but one or more rules failed.                                                                                                                            |
| `2`  | The audit could not run to completion: invalid configuration, source loading or JSONPath errors, interpolation errors, invalid rule parameters, or paths outside the project. |

Rule failures indicate non-compliance, not application errors.

A source that resolves to no values is not an execution error: Shapit reports a failed result (`valid: false`, message `Source resolved to no values`) and exits with `1`.

### CI integration

Add Shapit to your CI pipeline after installing project dependencies:

```yaml
- name: Audit project
  run: npx shapit audit
```

A non-zero exit code causes the CI step to fail.

## Options

### Command options

| Option                | `init` | `audit` | Description                                                        |
| --------------------- | :----: | :-----: | ------------------------------------------------------------------ |
| `project-dir`         |   ✓    |    ✓    | Target project directory. Defaults to the current directory.       |
| `-c, --config <file>` |   ✓    |    ✓    | Configuration filename for `init`, configuration path for `audit`. |

For `init`, the configuration filename defaults to `shapit.yml` and must not contain directory separators.

For `audit`, the configuration path defaults to `shapit.yml` and is resolved relative to the project root.

### Global options

| Option          | Description                    |
| --------------- | ------------------------------ |
| `-V, --version` | Display the installed version. |
| `--debug`       | Enable debug logging.          |
| `--quiet`       | Only display errors.           |
| `-h, --help`    | Display help.                  |

`--debug` and `--quiet` cannot be used together.
