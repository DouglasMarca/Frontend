import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AssignmentService, Assignment } from '../../services/assignment.service';
import { MessageService } from 'primeng/api';

// Importamos los servicios para llenar los dropdowns
import { BusService } from '../../services/bus.service';
import { DriverService } from '../../services/driver.service';
import { RouteService } from '../../services/route.service';

@Component({
  selector: 'app-assignment-list',
  templateUrl: './assignment-list.component.html',
  styleUrls: ['./assignment-list.component.scss']
})
export class AssignmentListComponent implements OnInit {
  
  private assignmentService = inject(AssignmentService);
  private busService = inject(BusService);
  private driverService = inject(DriverService);
  private routeService = inject(RouteService);
  
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  assignments: Assignment[] = [];
  
  // Listas para los dropdowns
  buses: any[] = [];
  drivers: any[] = [];
  routes: any[] = [];

  visible: boolean = false;
  assignmentForm: FormGroup;

  constructor() {
    this.assignmentForm = this.fb.group({
      busId: [null, Validators.required],
      driverId: [null, Validators.required],
      routeId: [null, Validators.required],
      assignedDate: [new Date(), Validators.required]
    });
  }

  ngOnInit() {
    this.loadAssignments();
  }

  loadAssignments() {
    this.assignmentService.getAssignments().subscribe({
      next: (data) => this.assignments = data,
      error: (err) => console.error(err)
    });
  }

  showDialog() {
    // Cargar las listas necesarias antes de mostrar el modal
    this.loadDropdowns();
    this.assignmentForm.reset({ assignedDate: new Date() });
    this.visible = true;
  }

  loadDropdowns() {
    // Usamos forkJoin en un caso real, pero aquí lo haremos simple
    this.busService.getBuses().subscribe(data => this.buses = data);
    this.driverService.getDrivers().subscribe(data => this.drivers = data);
    this.routeService.getRoutes().subscribe(data => this.routes = data);
  }

  saveAssignment() {
    if (this.assignmentForm.invalid) return;

    const formVal = this.assignmentForm.value;
    
    // Ajustar zona horaria local para que no reste horas al enviar
    // O simplificar enviando la fecha como string ISO
    const payload = {
        ...formVal,
        busId: formVal.busId.id,       // PrimeNG devuelve el objeto entero, sacamos el ID
        driverId: formVal.driverId.id,
        routeId: formVal.routeId.id
    };

    this.assignmentService.createAssignment(payload).subscribe({
      next: (res) => {
        this.messageService.add({ severity: 'success', summary: 'Asignado', detail: 'Asignación creada correctamente' });
        this.visible = false;
        this.loadAssignments();
      },
      error: (err) => {
        // Aquí mostramos el mensaje de validación del Backend ("Bus ya asignado")
        const msg = err.error?.message || 'Error al crear asignación';
        this.messageService.add({ severity: 'error', summary: 'Error Operativo', detail: msg });
      }
    });
  }

  complete(id: number) {
    if(confirm('¿Finalizar esta ruta y liberar el bus?')) {
        this.assignmentService.completeAssignment(id).subscribe({
            next: () => {
                this.messageService.add({ severity: 'info', summary: 'Finalizado', detail: 'Ruta finalizada' });
                this.loadAssignments();
            }
        });
    }
  }
}