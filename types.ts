
export enum MigrationPhase {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  ARCHITECTING = 'ARCHITECTING',
  GENERATING = 'GENERATING',
  TESTING = 'TESTING',
  VERIFYING = 'VERIFYING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface MigrationResult {
  analysis?: string;
  architecture?: string;
  modernizedCode?: string;
  testSuite?: string;
  verificationNotes?: string;
}

export interface LegacyFile {
  name: string;
  content: string;
  language?: string;
}
