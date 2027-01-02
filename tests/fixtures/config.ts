export const simpleConfig = `
version: 1
rules:
  - id: readme
    type: structure
    parameters:
      path: README.md
      kind: file
`

export const pluginConfig = `
version: 1
plugins:
  - ./plugins/test-plugin.js
rules:
  - id: plugin-test
    type: test-plugin/check
    parameters: {}
`

export const validPlugin = `
export default {
  name: 'test-plugin',
  rules: {
    check: {
      audit: async () => ({
        valid: true,
        message: 'Plugin check passed',
      }),
    },
  },
}
`

export const failingPlugin = `
export default {
  name: 'test-plugin',
  rules: {
    check: {
      audit: async () => ({
        valid: false,
        message: 'Plugin check failed',
      }),
    },
  },
}
`
export const invalidPlugin = `
export default {
  name: 'test-plugin',
  rules: {},
}
`
