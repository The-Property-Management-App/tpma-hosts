import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'tpma-forbidden',
  imports: [RouterLink],
  template: `
    <section class="mx-auto max-w-md p-8 text-center">
      <h1 class="mb-4 text-2xl font-semibold">Access denied</h1>
      <p class="mb-6">You don't have permission to view this page.</p>
      <a routerLink="/" class="underline">Back to home</a>
    </section>
  `,
})
export class Forbidden {}
