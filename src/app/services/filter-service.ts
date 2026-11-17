import { Injectable, Service } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class FilterService {
  private filterStatus: string = 'all';
  private filterCotegory: string = 'all';
  private filterPriority: string = 'all';
  private showCompleted: boolean = true;

  getStatusFilter(): string {
    return this.filterStatus;
  }
  setStatusFilter(status: string): void {
    this.filterStatus = status;
  }
  getCategoryFilter(): string {
    return this.filterCotegory;
  }
  setCategoryFilter(category: string): void {
    this.filterCotegory = category;
  }
  getPriorityFilter(): string {
    return this.filterPriority;
  }
  setPriorityFilter(priority: string): void {
    this.filterPriority = priority;
  }
  getShowCompleted(): boolean {
    return this.showCompleted;
  }
  setShowCompleted(completed: boolean): void {
    this.showCompleted = completed;
  }
  resetFilter(): void {
    this.filterStatus = 'all';
    this.filterCotegory = 'all';
    this.filterPriority = 'all';
    this.showCompleted = true;
  }
}
