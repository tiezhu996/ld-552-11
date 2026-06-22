declare global {
  interface OnboardingTodo {
    id: number;
    title: string;
    description?: string;
    sortOrder: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
  }

  interface OnboardingTask {
    id: number;
    candidateId: number;
    todoId?: number;
    title: string;
    description?: string;
    isCompleted: boolean;
    completedAt?: string;
    dueDate?: string;
    createdAt: string;
    updatedAt: string;
    candidate?: Candidate;
  }
}
export {};
