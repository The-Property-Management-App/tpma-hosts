import {Component, inject} from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from "@tpma/auth";
import { MatButton } from "@angular/material/button";

@Component({
  imports: [RouterModule, MatButton],
  selector: 'tpma-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected title = 'admin-host';
  protected readonly auth = inject(AuthService)
}
