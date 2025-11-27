import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StudentService, Student } from '../../services/student.service';
import { RouteService } from '../../services/route.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-student-list',
  templateUrl: './student-list.component.html',
  styleUrls: ['./student-list.component.scss']
})
export class StudentListComponent implements OnInit {
  
  private studentService = inject(StudentService);
  private routeService = inject(RouteService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  students: Student[] = [];
  routes: any[] = [];
  visible: boolean = false;
  
  // Formulario reactivo
  studentForm: FormGroup;

  constructor() {
    this.studentForm = this.fb.group({
      studentCode: ['', Validators.required],
      fullName: ['', Validators.required],
      grade: ['', Validators.required],
      // Coordenadas por defecto (Cochabamba)
      homeLatitude: [-17.3938, Validators.required],
      homeLongitude: [-66.1569, Validators.required],
      routeId: [null] // Ruta opcional
    });
  }

  ngOnInit() {
    this.loadStudents();
    this.loadRoutes();
  }

  loadStudents() {
    this.studentService.getStudents().subscribe({
      next: (data) => this.students = data,
      error: (err) => console.error(err)
    });
  }

  loadRoutes() {
    this.routeService.getRoutes().subscribe(data => this.routes = data);
  }

  showDialog() {
    // Resetear con coordenadas por defecto para que el mapa aparezca en Cochabamba
    this.studentForm.reset({
        homeLatitude: -17.3938,
        homeLongitude: -66.1569
    });
    this.visible = true;
  }

  // ESTA FUNCIÓN RECIBE EL CLIC DEL MAPA
  updateCoordinates(coords: {lat: number, lng: number}) {
    console.log("Ubicación seleccionada:", coords);
    this.studentForm.patchValue({
        homeLatitude: coords.lat,
        homeLongitude: coords.lng
    });
  }

  saveStudent() {
    if (this.studentForm.invalid) return;

    const formVal = this.studentForm.value;
    
    // Extraer ID de la ruta si viene de un dropdown (objeto) o null
    const payload = {
        ...formVal,
        routeId: formVal.routeId ? formVal.routeId.id : null
    };

    this.studentService.createStudent(payload).subscribe({
      next: (res) => {
        this.messageService.add({ severity: 'success', summary: 'Guardado', detail: 'Estudiante registrado con GPS' });
        this.visible = false;
        this.loadStudents();
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar' });
      }
    });
  }
}