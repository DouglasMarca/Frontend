import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface Route {
  id: number;
  name: string;
  startLocation: string;
  endLocation: string;
  
  // Nuevos campos GPS
  startLatitude: number;
  startLongitude: number;
  endLatitude: number;
  endLongitude: number;
  
  morningDeparture: string;
  afternoonDeparture: string;
}

@Injectable({
  providedIn: 'root'
})
export class RouteService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/Routes`;

  getRoutes(): Observable<Route[]> {
    return this.http.get<Route[]>(this.apiUrl);
  }

  createRoute(route: any): Observable<any> {
    return this.http.post(this.apiUrl, route);
  }

  // Actualizado: Enviamos el objeto completo que espera el Backend (.NET)
  optimizeRoute(students: any[], startLat: number, startLng: number, endLat: number, endLng: number): Observable<any[]> {
    const payload = {
      startLat: startLat,
      startLng: startLng,
      endLat: endLat,
      endLng: endLng,
      students: students
    };
    
    return this.http.post<any[]>(`${this.apiUrl}/optimize`, payload);
  }
}