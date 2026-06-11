import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { debounceTime } from 'rxjs/operators';
import { AuthService } from '../../auth/auth.service';
import { UserService } from './user.service';
import { User, UserPage } from './user.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatChipsModule,
    TranslateModule,
  ],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss'],
})
export class UserListComponent implements OnInit {
  private service = inject(UserService);
  private snack = inject(MatSnackBar);
  private auth = inject(AuthService);
  router = inject(Router);

  isSystemAdmin = this.auth.isSystemAdmin;
  items: User[] = [];
  totalElements = 0;
  pageSize = 10;
  pageIndex = 0;
  sortActive = 'username';
  sortDirection: 'asc' | 'desc' = 'asc';
  displayedColumns = ['username', 'fullName', 'email', 'roles', 'active', 'actions'];
  searchControl = new FormControl('');

  ngOnInit(): void {
    this.loadPage();
    this.searchControl.valueChanges.pipe(debounceTime(300)).subscribe((val) => {
      this.pageIndex = 0;
      this.loadPage(val || undefined);
    });
  }

  loadPage(search?: string): void {
    const sort = `${this.sortActive},${this.sortDirection}`;
    this.service.getPage(this.pageIndex, this.pageSize, sort, search).subscribe({
      next: (page: UserPage) => {
        this.items = page.content;
        this.totalElements = page.totalElements;
      },
      error: () => {
        this.snack.open('Failed to load users', 'Close', { duration: 3000 });
      },
    });
  }

  onPageChange(e: PageEvent): void {
    this.pageIndex = e.pageIndex;
    this.pageSize = e.pageSize;
    this.loadPage(this.searchControl.value || undefined);
  }

  onSort(sort: Sort): void {
    this.sortActive = sort.active || 'username';
    this.sortDirection = sort.direction || 'asc';
    this.loadPage(this.searchControl.value || undefined);
  }

  deleteItem(id: number): void {
    if (!confirm('Are you sure?')) return;
    this.service.delete(id).subscribe({
      next: () => {
        this.snack.open('Deleted', 'Close', { duration: 2000 });
        this.loadPage(this.searchControl.value || undefined);
      },
      error: () => {
        this.snack.open('Failed to delete', 'Close', { duration: 3000 });
      },
    });
  }
}
