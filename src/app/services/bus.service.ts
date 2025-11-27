import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment'; // Importamos la variable
import { Observable } from 'rxjs';

// Interfaz rápida (puedes moverla a una carpeta models)
export interface Bus {
  id: number;
  licensePlate: string;
  model: string;
  capacity: number;
  status: string;
}

@Injectable({
  providedIn: 'root'
})
export class BusService {
  // En Angular 18 se usa 'inject' en lugar del constructor (es más moderno)
  private http = inject(HttpClient);
  
  // Usamos la variable global. Si mañana cambia el puerto, solo tocas environment.ts
  private apiUrl = `${environment.apiUrl}/Buses`; 

  getBuses(): Observable<Bus[]> {
    return this.http.get<Bus[]>(this.apiUrl);
  }

  createBus(bus: any): Observable<any> {
    return this.http.post(this.apiUrl, bus);
  }
}