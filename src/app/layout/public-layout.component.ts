import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    MatToolbarModule,
    MatButtonModule,
    MatMenuModule,
    MatIconModule,
    TranslateModule,
  ],
  templateUrl: './public-layout.component.html',
  styleUrls: ['./public-layout.component.scss'],
})
export class PublicLayoutComponent {
  private router = inject(Router);
  private translate = inject(TranslateService);
  auth = inject(AuthService);

  languages = [
    { code: 'en', label: 'English', flag: '🇺🇸' },
    { code: 'my', label: 'မြန်မာ', flag: '🇲🇲' },
  ];

  get currentLang(): string {
    return this.translate.currentLang || 'en';
  }

  get currentLangObj() {
    return this.languages.find((l) => l.code === this.currentLang) || this.languages[0];
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }

  changeLanguage(code: string): void {
    this.translate.use(code);
    localStorage.setItem('locale', code);
  }

  goToApp(): void {
    this.router.navigate(['/app']);
  }
}
