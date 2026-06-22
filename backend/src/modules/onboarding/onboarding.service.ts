import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

interface CreateTodoDto {
  title: string;
  description?: string;
  sortOrder?: number;
}

interface UpdateTodoDto {
  title?: string;
  description?: string;
  sortOrder?: number;
  isActive?: boolean;
}

interface GenerateTasksDto {
  candidateId: number;
  startDate: string;
}

@Injectable()
export class OnboardingService {
  constructor(private prisma: PrismaService) {}

  listTodos(): Promise<any[]> {
    return this.prisma.onboardingTodo.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
  }

  createTodo(data: CreateTodoDto): Promise<any> {
    return this.prisma.onboardingTodo.create({ data: { title: data.title, description: data.description, sortOrder: data.sortOrder ?? 0 } });
  }

  updateTodo(id: number, data: UpdateTodoDto): Promise<any> {
    return this.prisma.onboardingTodo.update({ where: { id }, data });
  }

  deleteTodo(id: number): Promise<any> {
    return this.prisma.onboardingTodo.update({ where: { id }, data: { isActive: false } });
  }

  async listTasks(candidateId: number): Promise<any[]> {
    const tasks = await this.prisma.onboardingTask.findMany({
      where: { candidateId },
      orderBy: [{ isCompleted: 'asc' }, { createdAt: 'asc' }],
      include: { candidate: { select: { id: true, name: true, email: true } } },
    });
    return tasks;
  }

  async generateTasks(data: GenerateTasksDto): Promise<any[]> {
    const candidate = await this.prisma.candidate.findUnique({ where: { id: data.candidateId } });
    if (!candidate) throw new NotFoundException('Candidate not found');
    const todos = await this.prisma.onboardingTodo.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
    const startDate = new Date(data.startDate);
    const existing = await this.prisma.onboardingTask.findMany({ where: { candidateId: data.candidateId } });
    if (existing.length > 0) return existing;
    const tasks = await Promise.all(
      todos.map((todo, index) =>
        this.prisma.onboardingTask.create({
          data: {
            candidateId: data.candidateId,
            todoId: todo.id,
            title: todo.title,
            description: todo.description,
            dueDate: new Date(startDate.getTime() + index * 24 * 60 * 60 * 1000),
          },
        }),
      ),
    );
    return tasks;
  }

  async toggleTask(id: number): Promise<any> {
    const task = await this.prisma.onboardingTask.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    return this.prisma.onboardingTask.update({
      where: { id },
      data: { isCompleted: !task.isCompleted, completedAt: !task.isCompleted ? new Date() : null },
    });
  }

  async deleteTask(id: number): Promise<any> {
    return this.prisma.onboardingTask.delete({ where: { id } });
  }
}
