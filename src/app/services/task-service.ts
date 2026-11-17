import { Injectable } from '@angular/core';
import { Task } from '../task-manager/task-manager';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  tasks: Task[] = [
    {
      id: 1,
      title: 'Learn Angular',
      description: 'Learn angular from scratch',
      category: 'education',
      priority: 'high',
      dueDate: new Date('2026-09-01'),
      status: 'completed',
      createdAt: new Date(),
    },
    {
      id: 2,
      title: 'Buy Groceries',
      description: 'Purchase milk, breads, eggs, vegetables',
      category: 'shopping',
      priority: 'Medium',
      dueDate: new Date('2026-08-30'),
      status: 'pending',
      createdAt: new Date(),
    },
    {
      id: 3,
      title: 'Team meeting',
      description: 'Discuss Q1 project roadmap',
      category: 'work',
      priority: 'high',
      dueDate: new Date('2026-08-20'),
      status: 'completed',
      createdAt: new Date(),
    },
  ];

  getTasks(): Task[] {
    return this.tasks;
  }

  addTask(task: Task): void {
    this.tasks.push(task);
  }
  deleteTask(id: number): void {
    const index = this.tasks.findIndex((t) => t.id === id);
    if (index !== -1) {
      this.tasks.splice(index, 1);
    }
  }
  toggleTaskComplete(id: number): void {
    const task = this.tasks.find((t) => t.id === id);
    if (!task) {
      return;
    }
    if (task.status === 'completed') {
      task.status = 'pending';
      delete task.completedAt;
    } else {
      task.status = 'completed';
      task.completedAt = new Date();
    }
  }
}
