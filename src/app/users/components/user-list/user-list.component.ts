
import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subscription } from 'rxjs';
import { User } from '../../models/user.model';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent implements OnInit {
  users$: Observable<User[]>;
  isLoading = true;
  error: string | null = null;

  constructor(
    private userService: UserService,
    private router: Router
  ) {
    this.users$ = this.userService.getUsers();
  }

  ngOnInit(): void {
    this.users$ = this.userService.getUsers();
    this.users$.subscribe({
      next: () => this.isLoading = false,
      error: (err) => {
        console.error('Error loading users:', err);
        this.error = 'Failed to load users. Please try again later.';
        this.isLoading = false;
      }
    });
  }

  onEdit(userId: number): void {
    this.router.navigate(['/users', userId]);
  }

  onCreate(): void {
    this.router.navigate(['/users/new']);
  }

  onDelete(userId: number): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.userService.deleteUser(userId).subscribe({
        error: (err) => {
          console.error('Error deleting user:', err);
          alert('Failed to delete user. Please try again.');
        }
      });
    }
  }
}
