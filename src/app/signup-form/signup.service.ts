import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export type SignupPayload = Record<string, string | boolean>;

@Injectable({ providedIn: 'root' })

export class SignupService {
  private readonly http = inject(HttpClient);

  submit(payload: SignupPayload): Observable<unknown> {
    return this.http.post('/api/signups', payload);
  }
}
