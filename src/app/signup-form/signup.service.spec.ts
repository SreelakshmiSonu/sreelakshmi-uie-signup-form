import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SignupPayload, SignupService } from './signup.service';

describe('SignupService', () => {
  let service: SignupService;
  let http: HttpTestingController;

  const payload: SignupPayload = {
    firstName: 'Zoë',
    lastName: 'O’Brien',
    email: 'zoe@example.com',
    marketingConsent: true,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SignupService);
    http = TestBed.inject(HttpTestingController);
  });

  // fails the test if there are unexpected requests
  afterEach(() => http.verify());

  it('POSTs the payload to /api/signups and returns the response', () => {
    let response: unknown;
    service.submit(payload).subscribe((value) => (response = value));

    const req = http.expectOne('/api/signups');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);

    req.flush({ message: 'Sign-up received' });
    expect(response).toEqual({ message: 'Sign-up received' });
  });

  it('passes server errors to the caller', () => {
    let error: HttpErrorResponse | undefined;
    service.submit(payload).subscribe({
      error: (err: HttpErrorResponse) => (error = err),
    });

    http
      .expectOne('/api/signups')
      .flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });

    expect(error?.status).toBe(500);
  });
});