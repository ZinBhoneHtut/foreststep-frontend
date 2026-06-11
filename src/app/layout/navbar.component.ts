import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule, AsyncPipe } from '@angular/common';
import { map, startWith } from 'rxjs/operators';
import { Observable, merge } from 'rxjs';
import { LayoutService } from './layout.service';
import { ViewModeService } from './view-mode.service';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatMenuModule,
    MatIconModule,
    TranslateModule,
    AsyncPipe,
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  private router = inject(Router);
  translate = inject(TranslateService);
  layout = inject(LayoutService);
  viewMode = inject(ViewModeService);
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

  get currentDate(): string {
    const locale = this.currentLang === 'my' ? 'my-MM' : 'en-US';
    return new Date().toLocaleDateString(locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  pageTitle$: Observable<string> = merge(
    this.router.events.pipe(startWith(null)),
    this.translate.onLangChange.pipe(startWith(null))
  ).pipe(
    map(() => {
      const titles: Record<string, string> = {
        Home: this.translate.instant('dashboard.welcomeBack'),
        TreeList: this.translate.instant('treesPage.title'),
        TreeNew: this.translate.instant('treesPage.newTree'),
        TreeEdit: this.translate.instant('treesPage.editTree'),
        SpeciesList: this.translate.instant('speciesPage.title'),
        SpeciesNew: this.translate.instant('speciesPage.newSpecies'),
        SpeciesEdit: this.translate.instant('speciesPage.editSpecies'),
        UserList: this.translate.instant('usersPage.title'),
        UserNew: this.translate.instant('usersPage.newUser'),
        UserEdit: this.translate.instant('usersPage.editUser'),
        RoleList: this.translate.instant('rolesPage.title'),
        RoleNew: this.translate.instant('rolesPage.newRole'),
        RoleEdit: this.translate.instant('rolesPage.editRole'),
      };
      const segments = this.router.url.split('/').filter(Boolean);
      const routeName = segments[0] === 'app' ? segments[1] || 'Home' : segments[0] || 'Home';
      return titles[routeName] || this.translate.instant('app.name');
    })
  );

  changeLanguage(code: string): void {
    this.translate.use(code);
    localStorage.setItem('locale', code);
  }

  toggleSidebar(): void {
    this.layout.toggleSidebar();
  }

  toggleMobile(): void {
    this.layout.toggleMobile();
  }

  switchMode(): void {
    this.viewMode.toggle();
    this.router.navigate(['/app']);
  }
}
