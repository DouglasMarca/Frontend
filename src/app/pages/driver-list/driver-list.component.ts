import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DriverService, Driver } from '../../services/driver.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-driver-list',
  templateUrl: './driver-list.component.html',
  styleUrls: ['./driver-list.component.scss']
})
export class DriverListComponent implements OnInit {
  
  private driverService = inject(DriverService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  drivers: Driver[] = [];
  visible: boolean = false;
  driverForm: FormGroup;

  constructor() {
    this.driverForm = this.fb.group({
      fullName: ['', Validators.required],
      licenseNumber: ['', Validators.required],
      phoneNumber: ['', Validators.required],
      // CORRECCIÓN: Usamos 1 (Admin) en lugar de 0 para que SQL no rechace la FK.
      // En el futuro, aquí deberías poner el ID del usuario logueado o seleccionar un usuario de una lista.
      userId: [1, Validators.required] 
    });
  }

  ngOnInit() {
    this.loadDrivers();
  }

  loadDrivers() {
    this.driverService.getDrivers().subscribe({
      next: (data) => this.drivers = data,
      error: (err) => console.error(err)
    });
  }

  showDialog() {
    // Al abrir, reseteamos asegurando que userId sea 1
    this.driverForm.reset({ userId: 1 });
    this.visible = true;
  }

  saveDriver() {
    if (this.driverForm.invalid) return;

    this.driverService.createDriver(this.driverForm.value).subscribe({
      next: (res) => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Conductor registrado' });
        this.visible = false;
        this.loadDrivers();
      },
      error: (err) => {
        // Muestra el mensaje real del servidor si falla (ej: Licencia duplicada)
        const msg = err.error?.message || err.error || 'Error desconocido';
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar: ' + msg });
      }
    });
  }
}