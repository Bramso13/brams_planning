export interface LinearIssue {
  id: string;
  title: string;
  description?: string;
  priority: number;
  priorityLabel?: string;
  estimate?: number;
  dueDate?: string;
  state: {
    id: string;
    name: string;
    type: string;
  };
  project?: {
    id: string;
    name: string;
  };
  labels?: {
    nodes: Array<{
      id: string;
      name: string;
      color: string;
    }>;
  };
  url: string;
}

export interface LinearUser {
  id: string;
  name: string;
  email: string;
}

