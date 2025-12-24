import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private users: User[] = [];
  private usersSubject = new BehaviorSubject<User[]>([]);
  constructor() {
    this.loadInitialData();
  }
  private loadInitialData(): void {
    // Load initial data from localStorage or use default data
    const savedUsers = localStorage.getItem('users');
    if (savedUsers) {
      this.users = JSON.parse(savedUsers);
    } else {
      // Default data
      this.users = [
        {
          id: 1,
          name: 'John Doe',
          username: 'johndoe',
          email: 'john.doe@company.com',
          role: 'Administrator',
          status: 'Active',
          firstName: 'John',
          lastName: 'Doe',
          phone: '(123) 456-7890',
          timeZone: 'Central Time (US & Canada)',
          isPowerEnergyAlarmSuppressed: true
        },
        {
          id: 2,
          name: 'Jane Smith',
          username: 'janesmith',
          email: 'jane.smith@company.com',
          role: 'Manager',
          status: 'Active',
          firstName: 'Jane',
          lastName: 'Smith',
          phone: '(123) 456-7891',
          timeZone: 'Eastern Time (US & Canada)',
          isPowerEnergyAlarmSuppressed: false
        },
        {
          id: 3,
          name: 'Robert Johnson',
          username: 'rjohnson',
          email: 'robert.johnson@company.com',
          role: 'Developer',
          status: 'Active',
          firstName: 'Robert',
          lastName: 'Johnson',
          phone: '(123) 456-7892',
          timeZone: 'Pacific Time (US & Canada)',
          isPowerEnergyAlarmSuppressed: true
        },
      ];
      this.saveToLocalStorage();
    }
    this.usersSubject.next([...this.users]);
  }
  private saveToLocalStorage(): void {
    localStorage.setItem('users', JSON.stringify(this.users));
  }
  getUsers(): Observable<User[]> {
    return this.usersSubject.asObservable();
  }
  getUser(id: number): Observable<User | undefined> {
    const user = this.users.find(u => u.id === id);
    return of(user ? { ...user } : undefined);
  }
  createUser(userData: Omit<User, 'id'>): Observable<User> {
    const newUser: User = {
      ...userData,
      id: this.generateId()
    };
    this.users.push(newUser);
    this.saveToLocalStorage();
    this.usersSubject.next([...this.users]);
    return of(newUser);
  }
  updateUser(id: number, userData: Partial<User>): Observable<User> {
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) {
      throw new Error('User not found');
    }

    const updatedUser = { ...this.users[index], ...userData, id };
    this.users[index] = updatedUser;
    this.saveToLocalStorage();
    this.usersSubject.next([...this.users]);
    return of(updatedUser);
  }
  deleteUser(id: number): Observable<boolean> {
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) {
      return of(false);
    }

    this.users.splice(index, 1);
    this.saveToLocalStorage();
    this.usersSubject.next([...this.users]);
    return of(true);
  }
  private generateId(): number {
    return this.users.length > 0
      ? Math.max(...this.users.map(u => u.id)) + 1
      : 1;
  }
}
