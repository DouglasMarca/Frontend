import { Component, OnInit, inject, Inject, PLATFORM_ID, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouteService, Route } from '../../services/route.service';
import { StudentService } from '../../services/student.service'; 
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-route-list',
  templateUrl: './route-list.component.html',
  styleUrls: ['./route-list.component.scss']
})
export class RouteListComponent implements OnInit, OnDestroy {
  
  private routeService = inject(RouteService);
  private studentService = inject(StudentService);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  
  @ViewChild('optimizationMapContainer') optimizationMapContainer!: ElementRef;

  routes: Route[] = [];
  visible: boolean = false;
  routeForm: FormGroup;

  // Variables mapa visualización
  mapVisible: boolean = false;
  private map: any;
  optimizedStudents: any[] = [];
  selectedRoute: Route | null = null;

  // Coordenadas por defecto (Cochabamba Centro / Colegio)
  defaultStartLat = -17.3938;
  defaultStartLng = -66.1569;
  defaultEndLat = -17.3700; 
  defaultEndLng = -66.1800;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    this.routeForm = this.fb.group({
      name: ['', Validators.required],
      startLocation: ['', Validators.required],
      endLocation: ['Colegio Adventista', Validators.required], // Por defecto
      
      // Coordenadas ocultas pero requeridas
      startLatitude: [this.defaultStartLat, Validators.required],
      startLongitude: [this.defaultStartLng, Validators.required],
      endLatitude: [this.defaultEndLat, Validators.required],
      endLongitude: [this.defaultEndLng, Validators.required],

      morningDeparture: ['', Validators.required],
      afternoonDeparture: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.loadRoutes();
  }

  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
  }

  loadRoutes() {
    this.routeService.getRoutes().subscribe({
      next: (data) => this.routes = data,
      error: (err) => console.error(err)
    });
  }

  showDialog() {
    this.routeForm.reset({
        endLocation: 'Colegio Adventista',
        startLatitude: this.defaultStartLat,
        startLongitude: this.defaultStartLng,
        endLatitude: this.defaultEndLat,
        endLongitude: this.defaultEndLng
    });
    this.visible = true;
  }

  // Métodos para capturar eventos de los mapas pequeños
  updateStartCoords(coords: {lat: number, lng: number}) {
    this.routeForm.patchValue({
        startLatitude: coords.lat,
        startLongitude: coords.lng
    });
  }

  updateEndCoords(coords: {lat: number, lng: number}) {
    this.routeForm.patchValue({
        endLatitude: coords.lat,
        endLongitude: coords.lng
    });
  }

  saveRoute() {
    if (this.routeForm.invalid) return;
    const formValue = this.routeForm.value;
    
    const newRoute = {
        ...formValue,
        morningDeparture: formValue.morningDeparture.length === 5 ? formValue.morningDeparture + ':00' : formValue.morningDeparture,
        afternoonDeparture: formValue.afternoonDeparture.length === 5 ? formValue.afternoonDeparture + ':00' : formValue.afternoonDeparture
    };

    this.routeService.createRoute(newRoute).subscribe({
      next: (res) => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Ruta creada' });
        this.visible = false;
        this.loadRoutes();
      },
      error: (err) => this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al crear ruta' })
    });
  }

  // --- LÓGICA DE OPTIMIZACIÓN Y MAPA GRANDE ---

  openOptimizationMap(route: Route) {
    if (!isPlatformBrowser(this.platformId)) return;

    this.selectedRoute = route;
    this.mapVisible = true;

    this.studentService.getStudents().subscribe(allStudents => {
        // Filtrar estudiantes de esta ruta
        const routeStudents = allStudents.filter(s => s.routeId === route.id);

        if (routeStudents.length === 0) {
            this.messageService.add({ severity: 'warn', summary: 'Sin Estudiantes', detail: 'Mostrando solo inicio y fin.' });
            // Mostrar mapa vacío solo con inicio y fin
            setTimeout(() => { this.initMap([], route); }, 300);
            return;
        }

        // Llamar al optimizador con las coordenadas guardadas en la ruta
        this.routeService.optimizeRoute(
            routeStudents, 
            route.startLatitude, route.startLongitude, 
            route.endLatitude, route.endLongitude
        ).subscribe({
            next: (orderedList) => {
                this.optimizedStudents = orderedList;
                setTimeout(() => {
                    this.initMap(orderedList, route);
                }, 300);
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Fallo al optimizar' });
                setTimeout(() => { this.initMap(routeStudents, route); }, 300);
            }
        });
    });
  }

  async initMap(students: any[], route: Route) {
    const L = await import('leaflet');

    if (this.map) {
        this.map.remove();
        this.map = null;
    }

    if (!this.optimizationMapContainer) return;

    const startCoords: [number, number] = [route.startLatitude, route.startLongitude];
    const endCoords: [number, number] = [route.endLatitude, route.endLongitude];

    // Centramos el mapa en el inicio
    this.map = L.map(this.optimizationMapContainer.nativeElement).setView(startCoords, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(this.map);

    // Inyectar CSS si falta
    if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
    }

    setTimeout(() => { this.map.invalidateSize(); }, 200);

    // Marcadores Inicio y Fin
    L.circleMarker(startCoords, { color: 'green', radius: 10, fillOpacity: 0.9 }).addTo(this.map).bindPopup(`<b>INICIO</b><br>${route.startLocation}`);
    L.circleMarker(endCoords, { color: 'red', radius: 10, fillOpacity: 0.9 }).addTo(this.map).bindPopup(`<b>FIN</b><br>${route.endLocation}`);

    // Línea
    const latlngs: [number, number][] = [];
    latlngs.push(startCoords);

    students.forEach((s, index) => {
        const coords: [number, number] = [s.homeLatitude, s.homeLongitude];
        latlngs.push(coords);

        L.circleMarker(coords, { color: '#007bff', radius: 8, fillOpacity: 1, fillColor: 'white' })
         .addTo(this.map)
         .bindPopup(`<b>${index + 1}. ${s.fullName}</b><br>${s.grade}`);
    });

    latlngs.push(endCoords);

    L.polyline(latlngs, { color: 'blue', weight: 4 }).addTo(this.map);

    if (latlngs.length > 1) {
        this.map.fitBounds(L.polyline(latlngs).getBounds(), { padding: [50, 50] });
    }
  }
}