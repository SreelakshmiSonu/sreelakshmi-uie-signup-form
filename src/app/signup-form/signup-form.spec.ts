
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { of, throwError, Subject } from 'rxjs';

import { SignupForm } from './signup-form';
import { SignupService } from './signup.service';

describe('SignupForm', () => {
  let component: SignupForm;
  let fixture: ComponentFixture<SignupForm>;

  let signupService: {
    submit: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    signupService = {
      submit: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [SignupForm],
      providers: [
        {
          provide: SignupService,
          useValue: signupService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SignupForm);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  // 1. Component creation
  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  // 2. Initial form state
  it('should initialise the form as invalid', () => {
    expect(component.form.invalid).toBe(true);
    expect(component.status()).toBe('idle');
  });

  // 3. Required field validation
  it('should mark required fields as invalid when empty', () => {
    expect(component.form.controls.firstName.invalid).toBe(true);
    expect(component.form.controls.lastName.invalid).toBe(true);
    expect(component.form.controls.email.invalid).toBe(true);
    expect(component.form.controls.marketingConsent.invalid).toBe(true);
  });

  // 4. Name validation
  it('should reject names containing only whitespace', () => {
    component.form.controls.firstName.setValue('   ');

    expect(component.form.controls.firstName.invalid).toBe(true);
  });

  it('should reject names longer than 50 characters', () => {
    component.form.controls.firstName.setValue('A'.repeat(51));

    expect(component.form.controls.firstName.invalid).toBe(true);
  });

  // 5. Email validation
  it('should reject an invalid email address', () => {
    component.form.controls.email.setValue('invalid-email');

    expect(component.form.controls.email.invalid).toBe(true);
  });

  it('should accept a valid email address', () => {
    component.form.controls.email.setValue('sonu@example.com');

    expect(component.form.controls.email.valid).toBe(true);
  });

  // 6. Validation messages
  it('should show validation errors after submitting an invalid form', () => {
    component.onSubmit();
    fixture.detectChanges();

    expect(component.form.touched).toBe(true);
    expect(component.showError('firstName')).toBe(true);

    const error = fixture.nativeElement.querySelector(
      '#firstName-error'
    );

    expect(error).toBeTruthy();
    expect(error.textContent).toContain('Enter your first name');
  });

  // 7. Invalid form should not call the API
  it('should not call the service when the form is invalid', () => {
    component.onSubmit();

    expect(signupService.submit).not.toHaveBeenCalled();
  });

  // 8. Successful submission
  it('should submit trimmed form values when the form is valid', () => {
    signupService.submit.mockReturnValue(
      of({ message: 'Sign-up received' })
    );

    component.form.setValue({
      firstName: ' Sonu ',
      lastName: ' Test ',
      email: ' sonu@example.com ',
      marketingConsent: true
    });

    component.onSubmit();

    expect(signupService.submit).toHaveBeenCalledOnce();

    expect(signupService.submit).toHaveBeenCalledWith({
      firstName: 'Sonu',
      lastName: 'Test',
      email: 'sonu@example.com',
      marketingConsent: true
    });

    expect(component.status()).toBe('success');
  });

  // 9. Form reset after successful submission
  it('should reset the form after successful submission', () => {
    signupService.submit.mockReturnValue(of({}));

    component.form.setValue({
      firstName: 'Sonu',
      lastName: 'Test',
      email: 'sonu@example.com',
      marketingConsent: true
    });

    component.onSubmit();

    expect(component.form.getRawValue()).toEqual({
      firstName: '',
      lastName: '',
      email: '',
      marketingConsent: false
    });

    expect(component.status()).toBe('success');
  });

  // 10. API failure
  it('should set error status when the API request fails', () => {
    signupService.submit.mockReturnValue(
      throwError(() => new Error('API error'))
    );

    component.form.setValue({
      firstName: 'Sonu',
      lastName: 'Test',
      email: 'sonu@example.com',
      marketingConsent: true
    });

    component.onSubmit();

    expect(component.status()).toBe('error');
  });

  // 11. Prevent duplicate submissions
  it('should not submit again while a request is in progress', () => {
    const pendingRequest = new Subject<unknown>();

    signupService.submit.mockReturnValue(pendingRequest);

    component.form.setValue({
      firstName: 'Sonu',
      lastName: 'Test',
      email: 'sonu@example.com',
      marketingConsent: true
    });

    component.onSubmit();

    expect(component.status()).toBe('submitting');

    component.onSubmit();

    expect(signupService.submit).toHaveBeenCalledOnce();

    pendingRequest.complete();
  });

  // 12. Start again
  it('should return to idle status when startAgain is called', () => {
    component.status.set('success');

    component.startAgain();

    expect(component.status()).toBe('idle');
  });
});
