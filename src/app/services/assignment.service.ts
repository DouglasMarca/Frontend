import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface Assignment {
  id: number;
  busId: number;
  driverId: number;
  routeId: number;
  // Estos campos vienen llenos gracias al Backend
  busLicensePlate: string;
  driverName: string;
  routeName: string;
  assignedDate: string;
  isActive: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AssignmentService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/Assignments`;

  getAssignments(): Observable<Assignment[]> {
    return this.http.get<Assignment[]>(this.apiUrl);
  }

  createAssignment(assignment: any): Observable<any> {
    return this.http.post(this.apiUrl, assignment);
  }
  
  // Para marcar como completada (liberar bus)
  completeAssignment(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/complete`, {});
  }
}