interface Entry {
  name: string
  kind: 'file' | 'directory'
}

interface ReadScenario {
  name: string
  entries: {
    name: string
    kind: Entry['kind'] | 'symlink' | 'other'
  }[]
  expected: Entry[]
}

interface SelectScenario {
  name: string
  kind?: Entry['kind']
  expected: string[]
}

export const readScenarios = [
  {
    name: 'should list files and directories sorted alphabetically',
    entries: [
      { name: 'structure', kind: 'directory' },
      { name: 'registry.ts', kind: 'file' },
      { name: 'content', kind: 'directory' },
    ],
    expected: [
      { name: 'content', kind: 'directory' },
      { name: 'registry.ts', kind: 'file' },
      { name: 'structure', kind: 'directory' },
    ],
  },
  {
    name: 'should ignore symbolic links',
    entries: [
      { name: 'b.ts', kind: 'file' },
      { name: 'link-to-file', kind: 'symlink' },
      { name: 'link-to-directory', kind: 'symlink' },
      { name: 'a', kind: 'directory' },
    ],
    expected: [
      { name: 'a', kind: 'directory' },
      { name: 'b.ts', kind: 'file' },
    ],
  },
  {
    name: 'should ignore entries that are neither files nor directories',
    entries: [
      { name: 'socket', kind: 'other' },
      { name: 'a.ts', kind: 'file' },
    ],
    expected: [{ name: 'a.ts', kind: 'file' }],
  },
  {
    name: 'should return an empty list for an empty directory',
    entries: [],
    expected: [],
  },
] satisfies ReadScenario[]

export const selectData: Entry[] = [
  { name: 'content', kind: 'directory' },
  { name: 'registry.ts', kind: 'file' },
  { name: 'structure', kind: 'directory' },
]

export const selectScenarios = [
  {
    name: 'should select files and directories without kind',
    expected: ['content', 'registry.ts', 'structure'],
  },
  {
    name: 'should select only directories',
    kind: 'directory',
    expected: ['content', 'structure'],
  },
  {
    name: 'should select only files',
    kind: 'file',
    expected: ['registry.ts'],
  },
] satisfies SelectScenario[]
