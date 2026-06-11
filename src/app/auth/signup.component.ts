import { AfterViewInit, Component, ElementRef, inject, NgZone, ViewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { AuthService } from './auth.service';
import { ConfigService } from '../core/services/config.service';
import { ApiError } from '../core/models/api-error.model';

declare global {
  interface Window {
    google?: any;
  }
}

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    TranslateModule,
  ],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss'],
})
export class SignupComponent implements AfterViewInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private translate = inject(TranslateService);
  private config = inject(ConfigService);
  private ngZone = inject(NgZone);

  @ViewChild('googleBtn') googleBtnRef!: ElementRef;

  signupForm = this.fb.group({
    username: ['', [Validators.required, Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    phoneNumber: ['', [Validators.maxLength(20)]],
    address: ['', [Validators.maxLength(255)]],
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
      text: 'signup_with',
    });
  }

  private getGoogleErrorMessage(err: unknown): string {
    if (err instanceof ApiError) {
      // Return exact backend message for specific known error codes
      if (err.errorCode === 'ERR_301') {
        return err.message;
      }

      if (err.errorCode === 'ERR_USER_EXISTS' || err.errorCode === 'ERR_DUPLICATE_EMAIL') {
        return 'The user already exists with this email';
      }

      const msg = err.message || '';
      if (/already exists|duplicate email|email in use/i.test(msg)) {
        return 'The user already exists with this email';
      }

      return msg.replace(/^Business rule violation:\s*/i, '');
    }
    return 'Google sign-up failed';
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
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.errorMessage = '';

    const value = this.signupForm.value;
    const payload = {
      username: value.username!,
      email: value.email!,
      password: value.password!,
      fullName: value.fullName!,
      phoneNumber: value.phoneNumber || undefined,
      address: value.address || undefined,
    };

    this.auth.register(payload).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/app']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage =
          err instanceof ApiError
            ? err.message.replace(/^Business rule violation:\s*/i, '')
            : this.translate.instant('signup.registrationFailed');
      },
    });
  }
}
