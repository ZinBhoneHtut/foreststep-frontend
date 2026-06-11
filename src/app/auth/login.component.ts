import { AfterViewInit, Component, ElementRef, inject, NgZone, ViewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth/auth.service';
import { ConfigService } from '../core/services/config.service';
import { ApiError } from '../core/models/api-error.model';

declare global {
  interface Window {
    google?: any;
  }
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    TranslateModule,
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements AfterViewInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private config = inject(ConfigService);
  private ngZone = inject(NgZone);

  @ViewChild('googleBtn') googleBtnRef!: ElementRef;

  loginForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  loading = false;
  errorMessage = '';
  hidePassword = true;

  ngAfterViewInit(): void {
    this.initGoogleSignIn();
  }

  private initGoogleSignIn(): void {
    if (!this.config.googleClientId) {
      return;
    }

    if (window.google) {
      this.renderGoogleButton();
      return;
    }

    // Poll until the Google Identity Services script loads
    const interval = setInterval(() => {
      if (window.google) {
        clearInterval(interval);
        this.renderGoogleButton();
      }
    }, 100);

    // Give up after 10 seconds to avoid leaking the interval
    setTimeout(() => clearInterval(interval), 10_000);
  }

  private renderGoogleButton(): void {
    window.google.accounts.id.initialize({
      client_id: this.config.googleClientId,
      callback: (response: any) => this.ngZone.run(() => this.handleGoogleCredential(response)),
      auto_select: false,
    });
    window.google.accounts.id.renderButton(this.googleBtnRef.nativeElement, {
      theme: 'outline',
      size: 'large',
      width: '100%',
    });
  }

  private getGoogleErrorMessage(err: unknown): string {
    if (err instanceof ApiError) {
      // Return exact backend message for specific known error codes
      if (err.errorCode === 'ERR_301') {
        return err.message;
      }

      // Map known backend error codes to user-friendly messages
      if (err.errorCode === 'ERR_USER_EXISTS' || err.errorCode === 'ERR_DUPLICATE_EMAIL') {
        return 'The user already exists with this email';
      }

      // Fall back to message content for duplicate / already-exists errors
      const msg = err.message || '';
      if (/already exists|duplicate email|email in use/i.test(msg)) {
        return 'The user already exists with this email';
      }

      // Clean up business-rule prefix and pass through other backend messages
      return msg.replace(/^Business rule violation:\s*/i, '');
    }
    return 'Google sign-in failed';
  }

  private handleGoogleCredential(response: any): void {
    if (response.credential) {
      this.loading = true;
      this.errorMessage = '';
      this.auth.googleSignIn(response.credential).subscribe({
        next: () => {
          this.loading = false;
          this.router.navigate(['/app']);
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = this.getGoogleErrorMessage(err);
        },
      });
    }
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;
    this.loading = true;
    this.errorMessage = '';

    const { username, password } = this.loginForm.value;
    this.auth.login({ username: username!, password: password! }).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/app']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err instanceof ApiError? err.message.replace(/^Business rule violation:\s*/i, '') : 'Login failed';
      },
    });
  }
}
