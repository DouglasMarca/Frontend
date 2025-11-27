import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor() {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    
    // ⚠️ PEGA AQUÍ TU TOKEN LARGO (El que te dio el Login de Swagger)
    // Sin la palabra Bearer, solo las letras raras eyJ...
    const myToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJBZG1pbiIsImh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vd3MvMjAwOC8wNi9pZGVudGl0eS9jbGFpbXMvcm9sZSI6IlBhcmVudCIsIlVzZXJJZCI6IjEiLCJleHAiOjE3NjQyOTkxMTQsImlzcyI6IlNjaG9vbFRyYW5zcG9ydEFQSSIsImF1ZCI6IlNjaG9vbFRyYW5zcG9ydENsaWVudCJ9.CTDf5z_fra6gUpi962LwR3MbaYrU6CK3iE0tG5eL0Jg"; 

    if (myToken) {
      // Clonamos la petición y le agregamos la cabecera Authorization
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${myToken}`
        }
      });
    }

    return next.handle(request);
  }
}