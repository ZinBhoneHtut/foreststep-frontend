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
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { debounceTime } from 'rxjs/operators';
import { TreeService } from './tree.service';
import { Tree, TreePage } from './tree.model';
import { resolveImageUrl } from '../../shared/utils/image-url';
import {
  TreeActivityLogComponent,
  ActivityLogData,
} from './tree-activity-log.component';

@Component({
  selector: 'app-tree-list',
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
    MatChipsModule,
    MatMenuModule,
    MatDialogModule,
    TranslateModule,
  ],
  templateUrl: './tree-list.component.html',
  styleUrls: ['./tree-list.component.scss'],
})
export class TreeListComponent implements OnInit {
  private treeService = inject(TreeService);
  private snack = inject(MatSnackBar);
  private dialog = inject(MatDialog);
  router = inject(Router);

  trees: Tree[] = [];
  totalElements = 0;
  pageSize = 10;
  pageIndex = 0;
  sortActive = 'registrationNumber';
  sortDirection: 'asc' | 'desc' = 'asc';
  displayedColumns = ['image', 'registrationNumber', 'speciesName', 'ownerName', 'plantedDate', 'healthStatus', 'actions'];
  searchControl = new FormControl('');
  resolveImageUrl = resolveImageUrl;

  ngOnInit(): void {
    this.loadPage();
    this.searchControl.valueChanges.pipe(debounceTime(300)).subscribe((val) => {
      this.pageIndex = 0;
      this.loadPage(val || undefined);
    });
  }

  loadPage(search?: string): void {
    const sort = `${this.sortActive},${this.sortDirection}`;
    this.treeService.getPage(this.pageIndex, this.pageSize, sort, search).subscribe({
      next: (page: TreePage) => {
        this.trees = page.content;
        this.totalElements = page.totalElements;
      },
      error: () => {
        this.snack.open('Failed to load trees', 'Close', { duration: 3000 });
      },
    });
  }

  onPageChange(e: PageEvent): void {
    this.pageIndex = e.pageIndex;
    this.pageSize = e.pageSize;
    this.loadPage(this.searchControl.value || undefined);
  }

  onSort(sort: Sort): void {
    this.sortActive = sort.active || 'registrationNumber';
    this.sortDirection = sort.direction || 'asc';
    this.loadPage(this.searchControl.value || undefined);
  }

  deleteTree(id: number): void {
    if (!confirm('Are you sure?')) return;
    this.treeService.delete(id).subscribe({
      next: () => {
        this.snack.open('Deleted', 'Close', { duration: 2000 });
        this.loadPage(this.searchControl.value || undefined);
      },
      error: () => {
        this.snack.open('Failed to delete', 'Close', { duration: 3000 });
      },
    });
  }

  goToDetail(id: number): void {
    this.router.navigate(['/app/trees', id]);
  }

  openActivityLog(tree: Tree): void {
    const data: ActivityLogData = {
      treeId: tree.id,
      treeName: tree.speciesName || tree.treeSpecies?.commonName || 'Tree ' + tree.registrationNumber,
    };
    this.dialog.open(TreeActivityLogComponent, {
      data,
      width: '600px',
      maxWidth: '95vw',
      panelClass: 'activity-log-dialog-panel',
    });
  }
}
