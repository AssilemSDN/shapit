/**
 * Parameters for checking required and/or forbidden text in a project file.
 */
export interface ContentInput {
  path: string
  contains?: string
  not_contains?: string
}

/**
 * Content input with the file content observed from the filesystem.
 */
export interface ContentObservedInput extends ContentInput {
  content: string | undefined
}
