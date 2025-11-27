import { Component, EventEmitter, Input, OnInit, Output, Inject, PLATFORM_ID, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-map-picker',
  template: `<div #mapContainer style="height: 300px; width: 100%; background: #f0f0f0;"></div>`,
  standalone: false,
  styles: []
})
export class MapPickerComponent implements OnInit, OnDestroy {
  @Input() lat: number = -17.3938; 
  @Input() lng: number = -66.1569;
  @Output() locationSelected = new EventEmitter<{lat: number, lng: number}>();

  // Referencia directa al HTML (Más seguro que getElementById)
  @ViewChild('mapContainer') mapContainer!: ElementRef;

  private map: any;
  private marker: any;
  private resizeObserver: ResizeObserver | null = null;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.initMap();
    }
  }

  ngOnDestroy(): void {
    // Limpieza para evitar fugas de memoria
    if (this.map) {
      this.map.remove();
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  private async initMap(): Promise<void> {
    const L = await import('leaflet');

    // Inyección de CSS de seguridad
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    // Configuración de Iconos
    const iconRetinaUrl = 'assets/marker-icon-2x.png';
    const iconUrl = 'assets/marker-icon.png';
    const shadowUrl = 'assets/marker-shadow.png';
    const iconDefault = L.icon({
      iconRetinaUrl,
      iconUrl,
      shadowUrl,
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      tooltipAnchor: [16, -28],
      shadowSize: [41, 41]
    });
    L.Marker.prototype.options.icon = iconDefault;

    // Esperamos un poco a que el Modal renderice el HTML
    setTimeout(() => {
        if (!this.mapContainer) return; // Si aún no existe, salimos

        // Limpiar mapa previo si existe
        if (this.map) {
            this.map.remove();
        }

        // Inicializar mapa sobre el Elemento Nativo (div)
        this.map = L.map(this.mapContainer.nativeElement).setView([this.lat, this.lng], 15);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap'
        }).addTo(this.map);

        // Observer para redimensionar cuando el modal termine de animar
        this.resizeObserver = new ResizeObserver(() => {
            this.map?.invalidateSize();
        });
        this.resizeObserver.observe(this.mapContainer.nativeElement);

        // Marcador
        this.marker = L.marker([this.lat, this.lng], {draggable: true}).addTo(this.map);

        this.marker.on('dragend', () => {
            const position = this.marker.getLatLng();
            this.locationSelected.emit({ lat: position.lat, lng: position.lng });
        });

        this.map.on('click', (e: any) => {
            this.marker.setLatLng(e.latlng);
            this.locationSelected.emit({ lat: e.latlng.lat, lng: e.latlng.lng });
        });
        
        // Forzar un redibujado inmediato
        this.map.invalidateSize();
    }, 100);
  }
}