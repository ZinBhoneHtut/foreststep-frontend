import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';

export interface LightboxData {
  images: string[];
  startIndex?: number;
}

@Component({
  selector: 'app-tree-image-lightbox',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  templateUrl: './tree-image-lightbox.component.html',
  styleUrls: ['./tree-image-lightbox.component.scss'],
})
export class TreeImageLightboxComponent {
  currentIndex: number;

  constructor(
    public dialogRef: MatDialogRef<TreeImageLightboxComponent>,
    @Inject(MAT_DIALOG_DATA) public data: LightboxData
  ) {
    this.currentIndex = data.startIndex ?? 0;
  }

  get hasPrev(): boolean {
    return this.currentIndex > 0;
  }

  get hasNext(): boolean {
    return this.currentIndex < this.data.images.length - 1;
  }

  prev(): void {
    if (this.hasPrev) this.currentIndex--;
  }

  next(): void {
    if (this.hasNext) this.currentIndex++;
  }

  close(): void {
    this.dialogRef.close();
  }

  onBackdropClick(event: MouseEvent): void {
    // Only close when the click is on the backdrop, not the image
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft' && this.hasPrev) {
      this.prev();
    } else if (event.key === 'ArrowRight' && this.hasNext) {
      this.next();
    } else if (event.key === 'Escape') {
      this.close();
    }
  }
}
