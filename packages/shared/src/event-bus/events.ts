export interface AppEvents {
  'counter:increment': void
  'counter:changed': {
    value: number
  }

  'auth:login': {
    id: string
    name: string
  }

  'auth:logout': void

  'theme:changed': 'light' | 'dark'
}
