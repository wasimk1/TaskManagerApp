import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../services/task-service';
import { FilterService } from '../services/filter-service';
import { StatisticsService } from '../services/statistics-service';
export interface Task {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: string;
  dueDate: Date;
  status: string;
  createdAt: Date;
  completedAt?: Date;
}

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-task-manager',
  styleUrl: './task-manager.css',
  templateUrl: './task-manager.html',
})
export class TaskManager {
  private taskService: TaskService = inject(TaskService);
  private filterService: FilterService = inject(FilterService);
  private statisticService: StatisticsService = inject(StatisticsService);

  categories: string[] = [
    'work',
    'personal',
    'shopping',
    'health',
    'finance',
    'education',
    'other',
  ];
  priorities: string[] = ['low', 'medium', 'high', 'urgent'];
  statuses: string[] = ['pending', 'in-progress', 'completed', 'cancelled'];

  //Form data
  newTask: {
    title: string;
    description: string;
    category: string;
    priority: string;
    dueDate: string | Date;
    status: string;
  } = {
    title: '',
    description: '',
    category: '',
    priority: 'medium',
    dueDate: '',
    status: 'pending',
  };

  //Methods

  get filterStatus(): string {
    return this.filterService.getStatusFilter();
  }
  set filterStatus(value: string) {
    this.filterService.setStatusFilter(value);
  }
  get filterCategory(): string {
    return this.filterService.getCategoryFilter();
  }
  set filterCategory(value: string) {
    this.filterService.setCategoryFilter(value);
  }
  get filterPriority(): string {
    return this.filterService.getPriorityFilter();
  }
  set filterPriority(value: string) {
    this.filterService.setPriorityFilter(value);
  }
  get showCompleted(): boolean {
    return this.filterService.getShowCompleted();
  }
  set showCompleted(value: boolean) {
    this.filterService.setShowCompleted(value);
  }

  getTasks(): Task[] {
    return this.taskService.getTasks();
  }

  getCompletedTasksCount(): number {
    return this.statisticService.getCompletedTaskCount();
  }
  getPendingTasksCount(): number {
    return this.statisticService.getOverdueTaskCount();
  }
  getOverdueTasksCount(): number {
    return this.statisticService.getOverdueTaskCount();
  }
  getCompletionRate(): number {
    return this.statisticService.getCompletionRate();
  }

  getProductivityLevel(): string {
    return this.statisticService.getProductivitylevel();
  }

  onFieldFocus(field: string): void {}
  onFieldBlur(field: string): void {}

  addTask(): void {
    if (!this.newTask.title || !this.newTask.category || !this.newTask.dueDate) {
      return;
    }
    const task: Task = {
      id: Date.now(),
      title: this.newTask.title,
      description: this.newTask.description,
      category: this.newTask.category,
      priority: this.newTask.priority,
      dueDate: new Date(this.newTask.dueDate),
      status: this.newTask.status,
      createdAt: new Date(),
    };
    this.taskService.addTask(task);
    this.clearForm();
  }
  clearForm(): void {
    this.newTask = {
      title: '',
      description: '',
      category: '',
      priority: 'medium',
      dueDate: '',
      status: 'pending',
    };
  }

  getFilteredTask(): Task[] {
    let filtered = [...this.getTasks()];
    if (this.filterStatus !== 'all') {
      filtered = filtered.filter((temp) => temp.status === this.filterStatus);
    }
    if (this.filterCategory !== 'all') {
      filtered = filtered.filter((temp) => temp.category === this.filterCategory);
    }
    if (this.filterPriority !== 'all') {
      filtered = filtered.filter((temp) => temp.priority === this.filterPriority);
    }
    if (this.showCompleted === true) {
      filtered = filtered.filter((temp) => temp.status === 'completed');
    }
    return filtered;
  }

  toggleTaskCompleted(id: number): void {
    this.taskService.toggleTaskComplete(id);
  }

  isOverdue(task: Task): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(task.dueDate) < today && task.status != 'completed';
  }
  deleteTask(id: number): void {
    this.taskService.deleteTask(id);
  }
}
