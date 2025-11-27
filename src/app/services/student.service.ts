import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface Student {
  id: number;
  studentCode: string;
  fullName: string;
  grade: string;
  homeLatitude: number;
  homeLongitude: number;
  isActive: boolean;
  
  // AGREGAMOS ESTOS CAMPOS QUE FALTABAN:
  routeId?: number;     // Puede ser nulo/opcional (?)
  routeName?: string;   // Nombre de la ruta para mostrar
}

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/Students`;

  getStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(this.apiUrl);
  }

  createStudent(student: any): Observable<any> {
    return this.http.post(this.apiUrl, student);
  }
}