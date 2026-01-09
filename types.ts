
export interface TableData {
  table_id: string;
  table_name: string;
  headers: string[];
  rows: string[][];
}

export interface DocumentResult {
  document_title: string;
  tables: TableData[];
}

export interface FileState {
  file: File;
  previewUrl: string;
  base64: string;
  mimeType: string;
}

export enum ProcessingStatus {
  IDLE = 'idle',
  UPLOADING = 'uploading',
  EXTRACTING = 'extracting',
  COMPLETED = 'completed',
  ERROR = 'error'
}
