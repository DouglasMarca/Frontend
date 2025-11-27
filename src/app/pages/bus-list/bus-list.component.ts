import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BusService, Bus } from '../../services/bus.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-bus-list',
  templateUrl: './bus-list.component.html',
  styleUrls: ['./bus-list.component.scss']
})
export class BusListComponent implements OnInit {
  
  private busService = inject(BusService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  buses: Bus[] = [];
  
  // Variables para el modal
  visible: boolean = false;
  busForm: FormGroup;

  constructor() {
    // Definimos el formulario y sus reglas
    this.busForm = this.fb.group({
      licensePlate: ['', Validators.required],
      model: ['', Validators.required],
      capacity: [20, [Validators.required, Validators.min(1)]],
      status: ['Operational']
    });
  }

  ngOnInit() {
    this.loadBuses();
  }

  loadBuses() {
    this.busService.getBuses().subscribe({
      next: (data) => this.buses = data,
      error: (err) => console.error(err)
    });
  }

  showDialog() {
    this.busForm.reset({ capacity: 20, status: 'Operational' }); // Limpiar form
    this.visible = true; // Mostrar ventana
  }

  saveBus() {
    if (this.busForm.invalid) return;

    // Crear objeto bus a partir del formulario
    const newBus = this.busForm.value;

    this.busService.createBus(newBus).subscribe({
      next: (res) => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Bus creado correctamente' });
        this.visible = false; // Cerrar modal
        this.loadBuses();     // Recargar lista para ver el nuevo
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear el bus' });
      }
    });
  }
}