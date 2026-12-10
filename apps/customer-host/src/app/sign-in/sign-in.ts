import { Component } from '@angular/core';

@Component({
  selector: 'tpma-sign-in',
  imports: [],
  template: `
    <main class="min-h-screen grid place-items-center p-6">
      <section class="w-full max-w-sm rounded-lg border p-6 space-y-4">
        <h1 class="text-2xl font-semibold">Sign in</h1>
        <p class="text-sm">Placeholder. Keycloak sign-in comes later.</p>
        <button type="button" class="w-full rounded-md border px-4 py-2" disabled>Sign in</button>
      </section>
    </main>
  `
})
export class SignIn {}
