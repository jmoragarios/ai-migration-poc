import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Subscription } from 'rxjs';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-user-detail',
  templateUrl: './user-detail.component.html',
  styleUrls: ['./user-detail.component.scss']
})
export class UserDetailComponent implements OnInit, OnDestroy {
  userForm: FormGroup;
  userId: number | null = null;
  isEditMode = false;
  isLoading = false;
  error: string | null = null;
  private subscription = new Subscription();

  timeZones: string[] = [
    'Eastern Time (US & Canada)',
    'Central Time (US & Canada)',
    'Mountain Time (US & Canada)',
    'Pacific Time (US & Canada)',
    'Alaska',
    'Hawaii',
  ];

  roles = [
    { id: 'Administrator', name: 'Administrator' },
    { id: 'Manager', name: 'Manager' },
    { id: 'Developer', name: 'Developer' },
    { id: 'Analyst', name: 'Analyst' }
  ];

  statuses = [
    { id: 'Active', name: 'Active' },
    { id: 'Inactive', name: 'Inactive' }
  ];

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router,
    private modalService: NgbModal
  ) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    this.userForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      timeZone: ['', Validators.required],
      role: [null, Validators.required],
      status: ['Active', Validators.required],
      startDate: [today, Validators.required],
      isPowerEnergyAlarmSuppressed: [false]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.userId = id ? Number(id) : null;
    this.isEditMode = this.userId !== null && !isNaN(this.userId);

    if (this.isEditMode && this.userId) {
      this.loadUser(this.userId);
    }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  loadUser(userId: number): void {
    this.isLoading = true;
    this.error = null;

    this.subscription.add(
      this.userService.getUser(userId).subscribe({
        next: (user) => {
          if (user) {
            this.userForm.patchValue({
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              phone: user.phone,
              timeZone: user.timeZone,
              role: user.role,
              status: user.status,
              isPowerEnergyAlarmSuppressed: user.isPowerEnergyAlarmSuppressed
            });
          }
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Error loading user:', err);
          this.error = 'Failed to load user data. Please try again.';
          this.isLoading = false;
        }
      })
    );
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }
    this.isLoading = true;
    this.error = null;
    const userData = this.userForm.value;
    const userOperation = this.isEditMode && this.userId
      ? this.userService.updateUser(this.userId, userData)
      : this.userService.createUser(userData as Omit<User, 'id'>);
    this.subscription.add(
      userOperation.subscribe({
        next: () => {
          this.router.navigate(['/users']);
        },
        error: (err) => {
          console.error('Error saving user:', err);
          this.error = 'Failed to save user. Please try again.';
          this.isLoading = false;
        }
      })
    );
  }

  onCancel(): void {
    if (this.userForm.pristine || confirm('Are you sure you want to discard your changes?')) {
      this.router.navigate(['/users']);
    }
  }
}
