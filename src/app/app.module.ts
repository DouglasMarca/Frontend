import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { provideHttpClient, withFetch, HTTP_INTERCEPTORS, withInterceptorsFromDi } from '@angular/common/http';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// Componentes
import { AppComponent } from './app.component';
import { BusListComponent } from './pages/bus-list/bus-list.component';
import { DriverListComponent } from './pages/driver-list/driver-list.component';
import { StudentListComponent } from './pages/student-list/student-list.component';
import { AssignmentListComponent } from './pages/assignment-list/assignment-list.component';
import { RouteListComponent } from './pages/route-list/route-list.component';

// Interceptor
import { AuthInterceptor } from './interceptors/auth.interceptor';

// PrimeNG Modules
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { MenubarModule } from 'primeng/menubar';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
// NUEVOS MÓDULOS PARA ASIGNACIONES
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { MapPickerComponent } from './components/map-picker/map-picker.component';

const routes: Routes = [
  { path: '', redirectTo: 'buses', pathMatch: 'full' },
  { path: 'buses', component: BusListComponent },
  { path: 'drivers', component: DriverListComponent },
  { path: 'students', component: StudentListComponent },
  { path: 'assignments', component: AssignmentListComponent },
  { path: 'routes', component: RouteListComponent }
];

@NgModule({
  declarations: [
    AppComponent,
    BusListComponent,
    DriverListComponent,
    StudentListComponent,
    AssignmentListComponent,
    RouteListComponent,
    MapPickerComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    RouterModule.forRoot(routes),
    FormsModule,
    ReactiveFormsModule,
    // PrimeNG
    TableModule,
    ButtonModule,
    MenubarModule,
    TagModule,
    DialogModule,
    InputTextModule,
    ToastModule,
    DropdownModule, // <--- Agregar
    CalendarModule
  ],
  providers: [
    MessageService,
    provideHttpClient(
      withFetch(),
      withInterceptorsFromDi()
    ),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }