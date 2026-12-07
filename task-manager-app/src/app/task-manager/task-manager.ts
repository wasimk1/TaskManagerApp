import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../services/task-service';
import { FilterService } from '../services/filter-service';
import { StatisticsService } from '../services/statistics-service';
import { PriorityLabelPipe } from '../pipes/priority-label-pipe';
import { StatusLablePipe } from '../pipes/status-lable-pipe';
import { TaskApiService } from '../services/task-api-service';

export interface Task {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: string;
  dueDate: Date;
  status: string;
  createdAt: Date;
  completedAt?: Date | null;
}

@Component({
  imports: [CommonModule, FormsModule, PriorityLabelPipe, StatusLablePipe],
  selector: 'app-task-manager',
  styleUrl: './task-manager.css',
  templateUrl: './task-manager.html',
})
export class TaskManager implements OnInit {
  private taskService: TaskService = inject(TaskService);
  private filterService: FilterService = inject(FilterService);
  private statisticService: StatisticsService = inject(StatisticsService);
  private tasksApiService: TaskApiService = inject(TaskApiService);
  private cdr = inject(ChangeDetectorRef);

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

  //Error and Loading states
  errorMessage: string = '';
  isLoadingTasks: boolean = false;
  isAddingTask: boolean = false;
  isUpdatingTask: boolean = false;
  deleteTaskId: number | null = null;

  //ngOnInit
  ngOnInit(): void {
    this.isLoadingTasks = true;
    this.tasksApiService.getTasks().subscribe({
      next: (response: Task[]) => {
        this.taskService.setTasks(response);
        console.log('API Response:', response);
        console.log('Total Tasks:', this.getTasks().length);
        console.log('Filtered Tasks:', this.getFilteredTask().length);
        this.isLoadingTasks = false;
        // Trigger change detection
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorMessage = 'Failed to load tasks, Please refresh the page or try again later.';
        console.error('API Error loading tasks:', error);
        this.isLoadingTasks = false;
        // Trigger change detection
        this.cdr.detectChanges();
      },
      complete: () => {
        console.log('API call to fetch tasks completed.');
      },
    });
  }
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
    return this.statisticService.getPendingTaskCount();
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
    //this.taskService.addTask(task);
    this.isAddingTask = true;
    this.errorMessage = '';
    this.tasksApiService.createTask(task).subscribe({
      next: (response: Task) => {
        this.taskService.addTask(response);
        this.clearForm();
        console.log('Task added successfully:', response);
        this.isAddingTask = false;
        this.errorMessage = '';
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorMessage = 'Failed to add task. Please try again later.';
        console.error('API Error adding task:', error);
        this.isAddingTask = false;
        this.cdr.detectChanges();
      },
      complete: () => {
        this.isAddingTask = false;
        console.log('API call to add task completed.');
      },
    });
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
      filtered = filtered.filter((task) => task.status === this.filterStatus);
    }

    if (this.filterCategory !== 'all') {
      filtered = filtered.filter((task) => task.category === this.filterCategory);
    }

    if (this.filterPriority !== 'all') {
      filtered = filtered.filter((task) => task.priority === this.filterPriority);
    }

    // Exclude completed tasks only when unchecked
    if (!this.showCompleted) {
      filtered = filtered.filter((task) => task.status !== 'completed');
    }

    return filtered;
  }

  toggleTaskCompleted(id: number): void {
    this.isUpdatingTask = true;
    this.tasksApiService.getTaskById(id).subscribe({
      next: (response: Task) => {
        if (!response) {
          console.error(`Task with ID ${id} not found.`);
          return;
        }
        const newStatus = response.status === 'completed' ? 'pending' : 'completed';
        const updatedData: Task = {
          ...response,
          status: newStatus,
          completedAt: newStatus === 'completed' ? new Date() : null,
        };
        this.tasksApiService.updateTask(id, updatedData).subscribe({
          next: (updatedTask: Task) => {
            this.taskService.toggleTaskComplete(updatedTask.id);
            this.errorMessage = '';
            this.isUpdatingTask = false;
            console.log('Task status updated successfully:', updatedTask);
            this.cdr.detectChanges();
          },
          error: (error) => {
            this.errorMessage = 'Failed to update task status. Please try again later.';
            console.error('API Error updating task status:', error);
            this.isUpdatingTask = false;
            this.cdr.detectChanges();
          },
        });
      },
      error: (error) => {
        this.errorMessage = 'Failed to get the task details. Please try again later.';
        console.error('API Error fetching task details:', error);
        this.isUpdatingTask = false;
        this.cdr.detectChanges();
      },
      complete: () => {
        console.log('API call to fetch task details completed.');
        this.isUpdatingTask = false;
      },
    });
  }

  isOverdue(task: Task): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(task.dueDate) < today && task.status != 'completed';
  }
  deleteTask(id: number): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.deleteTaskId = id;
      this.errorMessage = '';
      this.tasksApiService.deleteTask(id).subscribe({
        next: (response: void) => {
          this.taskService.deleteTask(id);
          console.log('Task deleted successfully:', response);
          this.errorMessage = '';
          this.deleteTaskId = null;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('API Error deleting task:', error);
          this.errorMessage = 'Failed to delete task. Please try again later.';
          this.deleteTaskId = null;
          this.cdr.detectChanges();
        },
        complete: () => {
          console.log('API call to delete task completed.');
        },
      });
    }
  }
}
