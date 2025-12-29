
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { User } from '../../models/user.model';
import { UserService } from '../../services/user.service';
import { ColDef, GridApi, GridReadyEvent } from 'ag-grid-community';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent implements OnInit {
  private gridApi!: GridApi;

  // Default Column Definitions
  public columnDefs: ColDef[] = [
    { field: 'firstName', headerName: 'First Name', sortable: true, filter: true },
    { field: 'lastName', headerName: 'Last Name', sortable: true, filter: true },
    { field: 'email', headerName: 'Email', sortable: true, filter: true },
    {
      field: 'role',
      headerName: 'Role',
      sortable: true,
      filter: true,
      width: 120
    },
    {
      field: 'status',
      headerName: 'Status',
      sortable: true,
      filter: true,
      width: 120,
      cellClass: params => params.value === 'Active' ? 'text-success fw-bold' : 'text-secondary'
    },
    {
      headerName: 'Actions',
      field: 'id',
      width: 150,
      cellRenderer: (params: any) => {
        const div = document.createElement('div');
        div.className = 'btn-group btn-group-sm';

        const editBtn = document.createElement('button');
        editBtn.className = 'btn btn-outline-primary me-2';
        editBtn.innerHTML = '<i class="bi bi-pencil"></i>';
        editBtn.addEventListener('click', () => this.onEdit(params.value));

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn btn-outline-danger';
        deleteBtn.innerHTML = '<i class="bi bi-trash"></i>';
        deleteBtn.addEventListener('click', () => this.onDelete(params.value));

        div.appendChild(editBtn);
        div.appendChild(deleteBtn);
        return div;
      },
      sortable: false,
      filter: false
    }
  ];

  // Default Column Types
  public defaultColDef: ColDef = {
    sortable: true,
    filter: true,
    resizable: true
  };

  // Row Data
  public rowData: User[] = [];

  // Loading and error states
  public isLoading = true;
  public error: string | null = null;

  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  // Load users data
  private loadUsers(): void {
    this.isLoading = true;
    this.error = null;
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.rowData = [...users]; // Create a new array reference to trigger change detection
        if (this.gridApi) {
          this.gridApi.setRowData(users); // Explicitly update the grid data
          this.gridApi.sizeColumnsToFit(); // Resize columns to fit the grid
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading users:', err);
        this.error = 'Failed to load users. Please try again later.';
        this.isLoading = false;
        if (this.gridApi) {
          this.gridApi.showNoRowsOverlay();
        }
      }
    });
  }

  // Grid ready event
  onGridReady(params: GridReadyEvent): void {
    this.gridApi = params.api;
    // Auto-size all columns to fit the grid width
    this.gridApi.sizeColumnsToFit();
  }

  onEdit(userId: number): void {
    this.router.navigate(['/users', userId]);
  }

  onCreate(): void {
    this.router.navigate(['/users/new']);
  }

  async onDelete(userId: number): Promise<void> {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You are about to delete this user. This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    });

    if (result.isConfirmed) {
      this.userService.deleteUser(userId).subscribe({
        next: () => {
          // Refresh the grid after successful deletion
          this.loadUsers();
          Swal.fire(
            'Deleted!',
            'The user has been deleted successfully.',
            'success'
          );
        },
        error: (err) => {
          console.error('Error deleting user:', err);
          Swal.fire(
            'Error!',
            'Failed to delete user. Please try again.',
            'error'
          );
        }
      });
    }
  }
}
