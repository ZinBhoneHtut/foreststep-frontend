import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink, MatButtonModule, MatIconModule, TranslateModule],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.scss'],
})
export class LandingComponent {
  private router = inject(Router);

  features = [
    { icon: 'park', translationKey: 'trackTrees' },
    { icon: 'eco', translationKey: 'browseSpecies' },
    { icon: 'forest', translationKey: 'manage' },
  ];

  steps = [
    { number: 1, translationKey: 'step1' },
    { number: 2, translationKey: 'step2' },
    { number: 3, translationKey: 'step3' },
  ];

  scrollToId(id: string, event: Event): void {
    event.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
