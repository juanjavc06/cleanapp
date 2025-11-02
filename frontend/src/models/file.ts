export interface FileHistory {
  action: string
  timestamp: Date
}

export interface FileModel {
  _id: unknown
  bucket: string
  key: string
  originalName: string
  extension: string
  size: number
  url: string
  history: FileHistory[]
}
