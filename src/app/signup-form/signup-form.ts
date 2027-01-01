import { afterNextRender, Component, computed, DestroyRef, ElementRef, inject, Injector, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { timeout } from 'rxjs';
import { SignupService } from './signup.service';

const nameRules = [Validators.required, Validators.pattern(/.*\S.*/), Validators.maxLength(50)];
const emailPattern = /^\s*[^\s@]+@[^\s@]+\.[^\s@]+\s*$/;

const messages = {
  idle: '',
  submitting: 'Signing up…',
  success: 'Thanks, you’re signed up.',
  error: 'Sorry, we couldn’t sign you up. Please try again.',
};

@Component({
  selector: 'app-signup-form',
  imports: [ReactiveFormsModule],
  templateUrl: './signup-form.html',
  styleUrl: './signup-form.scss',
})
export class SignupForm {
  private readonly service = inject(SignupService);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  readonly form = new FormGroup({
    firstName: new FormControl('', { nonNullable: true, validators: nameRules }),
    lastName: new FormControl('', { nonNullable: true, validators: nameRules }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(emailPattern), Validators.maxLength(254)],
    }),
    marketingConsent: new FormControl(false, {
      nonNullable: true,
      validators: Validators.requiredTrue,
    }),
  });

  readonly status = signal<keyof typeof messages>('idle');
  readonly message = computed(() => messages[this.status()]);

  showError(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  onSubmit(): void {
    if (this.status() === 'submitting') return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.status.set('idle');
      afterNextRender(
        () => this.host.nativeElement.querySelector<HTMLElement>('input.ng-invalid')?.focus(),
        { injector: this.injector },
      );
      return;
    }

    const { firstName, lastName, email, marketingConsent } = this.form.getRawValue();
    this.status.set('submitting');

    this.service
      .submit({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        marketingConsent,
      })
      .pipe(timeout(10_000), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.form.reset();
          this.status.set('success');
        },
        error: () => this.status.set('error'),
      });
  }

  startAgain(): void {
    this.status.set('idle');
  }
}