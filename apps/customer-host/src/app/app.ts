import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from "@tpma/auth";

@Component({
  imports: [RouterModule],
  selector: 'tpma-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected title = 'customer-host';
  protected readonly auth = inject(AuthService)
}
