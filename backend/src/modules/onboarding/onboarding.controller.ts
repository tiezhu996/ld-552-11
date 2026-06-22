import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Roles } from '../../decorators/roles.decorator';
import { UserRole } from '../../constants/enums';
import { OnboardingService } from './onboarding.service';

@Controller('onboarding')
export class OnboardingController {
  constructor(private onboardingService: OnboardingService) {}

  @Get('todos')
  @Roles(UserRole.HR, UserRole.ADMIN)
  listTodos() {
    return this.onboardingService.listTodos();
  }

  @Post('todos')
  @Roles(UserRole.HR, UserRole.ADMIN)
  createTodo(@Body() body: { title: string; description?: string; sortOrder?: number }) {
    return this.onboardingService.createTodo(body);
  }

  @Patch('todos/:id')
  @Roles(UserRole.HR, UserRole.ADMIN)
  updateTodo(@Param('id') id: string, @Body() body: { title?: string; description?: string; sortOrder?: number; isActive?: boolean }) {
    return this.onboardingService.updateTodo(+id, body);
  }

  @Delete('todos/:id')
  @Roles(UserRole.HR, UserRole.ADMIN)
  deleteTodo(@Param('id') id: string) {
    return this.onboardingService.deleteTodo(+id);
  }

  @Get('tasks')
  @Roles(UserRole.HR, UserRole.ADMIN, UserRole.HIRING_MANAGER)
  listTasks(@Query('candidateId') candidateId: string) {
    return this.onboardingService.listTasks(+candidateId);
  }

  @Post('tasks/generate')
  @Roles(UserRole.HR, UserRole.ADMIN)
  generateTasks(@Body() body: { candidateId: number; startDate: string }) {
    return this.onboardingService.generateTasks(body);
  }

  @Patch('tasks/:id/toggle')
  @Roles(UserRole.HR, UserRole.ADMIN, UserRole.HIRING_MANAGER)
  toggleTask(@Param('id') id: string) {
    return this.onboardingService.toggleTask(+id);
  }

  @Delete('tasks/:id')
  @Roles(UserRole.HR, UserRole.ADMIN)
  deleteTask(@Param('id') id: string) {
    return this.onboardingService.deleteTask(+id);
  }
}
