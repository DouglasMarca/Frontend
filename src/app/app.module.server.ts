import { NgModule } from '@angular/core';
import { ServerModule } from '@angular/platform-server';

import { AppModule } from './app.module';
import { AppComponent } from './app.component';

@NgModule({
  imports: [
    AppModule, // Hereda todo del módulo cliente
    ServerModule,
  ],
  bootstrap: [AppComponent],
})
export class AppServerModule {}