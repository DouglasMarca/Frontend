import { Component, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  items: MenuItem[] | undefined;

  ngOnInit() {
    this.items = [
      {
        label: 'Sistema de Transporte',
        icon: 'pi pi-fw pi-home',
        routerLink: ['/buses']
      },
      {
        label: 'Gestión',
        icon: 'pi pi-fw pi-cog',
        items: [
          {
            label: 'Buses',
            icon: 'pi pi-fw pi-truck',
            routerLink: ['/buses']
          },
          {
            label: 'Conductores',
            icon: 'pi pi-fw pi-id-card',
            routerLink: ['/drivers']
          },
          {
            label: 'Estudiantes',
            icon: 'pi pi-fw pi-user',
            routerLink: ['/students']
          },
          // AGREGADO: Nueva opción para Asignaciones
          {
            label: 'Asignaciones',
            icon: 'pi pi-fw pi-calendar',
            routerLink: ['/assignments']
          },
          {
            label: 'Rutas',
            icon: 'pi pi-fw pi-map',
            routerLink: ['/routes']
          }
        ]
      }
    ];
  }
}