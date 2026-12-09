import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'tpma-forbidden',
  imports: [RouterLink],
  template: `
    <section class="">
      <h1 class="">Access denied</h1>
      <p class="">You don't have permission to view this page.</p>
      <a routerLink="/" class="">Back to home</a>
    </section>
  `,
})
export class Forbidden {}
