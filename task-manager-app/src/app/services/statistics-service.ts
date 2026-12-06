import { Injectable, Service, inject } from '@angular/core';
import { TaskService } from './task-service';

@Injectable({
  providedIn: 'root',
})
export class StatisticsService {
  private taskServices: TaskService = inject(TaskService);

  getCompletedTaskCount(): number {
    return this.taskServices.getTasks().filter((x) => x.status === 'completed').length;
  }
  getPendingTaskCount(): number {
    return this.taskServices.getTasks().filter((x) => x.status === 'pending').length;
  }
  getOverdueTaskCount(): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.taskServices
      .getTasks()
      .filter((x) => new Date(x.dueDate) < today && x.status != 'completed').length;
  }

  getCompletionRate(): number {
    const tasks = this.taskServices.getTasks();
    if (tasks.length == 0) {
      return 0;
    }
    const completed = this.getCompletedTaskCount();
    const total = tasks.length;
    return Math.round((completed / total) * 100);
  }
  getProductivitylevel(): string {
    const level = this.getCompletedTaskCount();
    if (level >= 80) return 'excellent';
    if (level >= 60) return 'good';
    if (level >= 40) return 'needs-improvement';
    return 'poor';
  }
}
