import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface Driver {
  id: number;
  fullName: string;
  licenseNumber: string;
  phoneNumber: string;
  userId: number;
}

@Injectable({
  providedIn: 'root'
})
export class DriverService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/Drivers`;

  getDrivers(): Observable<Driver[]> {
    return this.http.get<Driver[]>(this.apiUrl);
  }

  // Método para crear (lo usaremos pronto)
  createDriver(driver: any): Observable<any> {
    return this.http.post(this.apiUrl, driver);
  }
}