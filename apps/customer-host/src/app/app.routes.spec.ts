import { Component, signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Route, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { loadRemoteModule } from '@angular-architects/native-federation';
import { AuthService, authGuard } from '@tpma/auth';
import { appRoutes } from './app.routes';
import { Forbidden } from './forbidden';

vi.mock('@angular-architects/native-federation', () => ({ loadRemoteModule: vi.fn() }));

@Component({ selector: 'tpma-remote-stub', template: 'remote catalog works' })
class CatalogStub {}

const remoteRoutes: Route[] = [{ path: '', component: CatalogStub }];

describe('appRoutes', () => {
  const byPath = (path: string) => appRoutes.find((r) => r.path === path);

  beforeEach(() => {
    vi.mocked(loadRemoteModule).mockReset().mockResolvedValue({ appRoutes: remoteRoutes });
  });

  describe('config', () => {
    it('should declare exactly the root, catalog and forbidden routes', () => {
      expect(appRoutes.map((r) => r.path)).toEqual(['', 'catalog', 'forbidden']);
    });

    it('should redirect the empty path to catalog with a full match', () => {
      expect(byPath('')).toEqual({ path: '', pathMatch: 'full', redirectTo: 'catalog' });
    });

    it('should guard catalog with authGuard only', () => {
      expect(byPath('catalog')?.canActivate).toEqual([authGuard]);
    });

    it('should load catalog children from the property-catalog remote', async () => {
      const children = await (byPath('catalog')?.loadChildren as () => Promise<Route[]>)();
      expect(loadRemoteModule).toHaveBeenCalledWith('property-catalog', './Routes');
      expect(children).toBe(remoteRoutes);
    });

    it('should propagate a remote load failure', async () => {
      vi.mocked(loadRemoteModule).mockRejectedValue(new Error('remote down'));
      await expect((byPath('catalog')?.loadChildren as () => Promise<Route[]>)()).rejects.toThrow(
        'remote down',
      );
    });

    it('should lazy-load the Forbidden component without a guard', async () => {
      const route = byPath('forbidden');
      expect(route?.canActivate).toBeUndefined();
      await expect((route?.loadComponent as () => Promise<unknown>)()).resolves.toBe(Forbidden);
    });
  });

  describe('navigation', () => {
    let isAuthenticated: WritableSignal<boolean>;
    let auth: { isAuthenticated: WritableSignal<boolean>; login: ReturnType<typeof vi.fn> };

    beforeEach(() => {
      isAuthenticated = signal(false);
      auth = { isAuthenticated, login: vi.fn() };
      TestBed.configureTestingModule({
        providers: [provideRouter(appRoutes), { provide: AuthService, useValue: auth }],
      });
    });

    it('should render the remote catalog when signed in', async () => {
      isAuthenticated.set(true);
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/catalog');

      expect(TestBed.inject(Router).url).toBe('/catalog');
      expect(harness.routeNativeElement?.textContent).toContain('remote catalog works');
      expect(auth.login).not.toHaveBeenCalled();
    });

    it('should redirect / to /catalog', async () => {
      isAuthenticated.set(true);
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/');

      expect(TestBed.inject(Router).url).toBe('/catalog');
    });

    it('should block catalog and start login when signed out', async () => {
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/catalog');

      expect(auth.login).toHaveBeenCalledTimes(1);
      expect(TestBed.inject(Router).url).toBe('/');
      expect(harness.routeNativeElement?.textContent ?? '').not.toContain('remote catalog works');
    });

    it('should render the forbidden page without signing in', async () => {
      const harness = await RouterTestingHarness.create();

      const page = await harness.navigateByUrl('/forbidden', Forbidden);

      expect(page).toBeInstanceOf(Forbidden);
      expect(harness.routeNativeElement?.textContent).toContain('Access denied');
      expect(harness.routeNativeElement?.querySelector('a')?.getAttribute('href')).toBe('/');
      expect(auth.login).not.toHaveBeenCalled();
    });
  });
});
