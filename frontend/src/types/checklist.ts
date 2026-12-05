
export interface ChecklistNote {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  content: string;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
  notes: ChecklistNote[];
}

export interface ChecklistItemCreateDto {
  title: string;
  content: string;
}

export interface ChecklistCompletionDto {
  isCompleted: boolean;
}

