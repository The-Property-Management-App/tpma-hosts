import { Component } from '@angular/core';
import { MatButtonModule } from "@angular/material/button";
import { MatCardModule } from "@angular/material/card";

@Component({
  selector: 'tpma-sign-in', imports: [MatButtonModule,MatCardModule],
  template: `
    <main class="min-h-screen grid place-items-center p-6">
      <mat-card class="w-full max-w-sm">
        <mat-card-header><mat-card-title>Admin sign in</mat-card-title></mat-card-header>
        <mat-card-content><p>Placeholder. Keycloak sign-in comes later.</p></mat-card-content>
        <mat-card-actions><button mat-flat-button disabled>Sign in</button></mat-card-actions>
      </mat-card>
    </main>
  `
})
export class SignIn {}
