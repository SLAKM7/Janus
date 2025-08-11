export interface WorkflowMetadata {
  id: string;
  name: string;
  description: string;
  version?: string;
  author?: string;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
  thumbnail?: string;
}

export interface WorkflowDirectory {
  path: string;
  name: string;
  type: 'folder' | 'workflow';
  metadata?: WorkflowMetadata;
  children?: WorkflowDirectory[];
}

export interface WorkflowSearchResult {
  path: string;
  name: string;
  metadata: WorkflowMetadata;
  matchScore: number;
  matchType: 'name' | 'path' | 'description' | 'tag';
}