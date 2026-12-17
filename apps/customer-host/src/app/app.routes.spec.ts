import { Component, signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Route, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { loadRemoteModule } from '@angular-architects/native-federation';
import { AuthService, authGuard } from '@tpma/auth';
import { appRoutes } from './app.routes';
import { Forbidden } from './forbidden';
import axe from 'axe-core';


/** Runs axe's WCAG 2.x A/AA rules; color-contrast is off because jsdom has no layout. */
async function a11yViolations(el: Element): Promise<string[]> {
  const { violations } = await axe.run(el, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    rules: { 'color-contrast': { enabled: false } },
  });
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
}

vi.mock('@angular-architects/native-federation', () => ({ loadRemoteModule: vi.fn() }));

@Component({ selector: 'tpma-remote-stub', template: 'remote works' })
class RemoteStub {}

const remoteRoutes: Route[] = [{ path: '', component: RemoteStub }];

describe('appRoutes', () => {
  const byPath = (path: string) => appRoutes.find((r) => r.path === path);

  beforeEach(() => {
    vi.mocked(loadRemoteModule).mockReset().mockResolvedValue({ appRoutes: remoteRoutes });
  });

  describe('config', () => {
    it('should declare exactly the root, catalog, account, book and forbidden routes', () => {
      expect(appRoutes.map((r) => r.path)).toEqual(['', 'catalog', 'account', 'book', 'forbidden']);
    });

    it('should redirect the empty path to catalog with a full match', () => {
      expect(byPath('')).toEqual({ path: '', pathMatch: 'full', redirectTo: 'catalog' });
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

    it('should guard account with authGuard and load it from the account-portal remote', async () => {
      const route = byPath('account');
      expect(route?.canActivate).toEqual([authGuard]);
      const children = await (route?.loadChildren as () => Promise<Route[]>)();
      expect(loadRemoteModule).toHaveBeenCalledWith('account-portal', './Routes');
      expect(children).toBe(remoteRoutes);
    });

    it('should load book from the short-term-booking remote without a guard', async () => {
      const route = byPath('book');
      expect(route?.canActivate).toBeUndefined();
      const children = await (route?.loadChildren as () => Promise<Route[]>)();
      expect(loadRemoteModule).toHaveBeenCalledWith('short-term-booking', './Routes');
      expect(children).toBe(remoteRoutes);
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
      expect(harness.routeNativeElement?.textContent).toContain('remote works');
      expect(auth.login).not.toHaveBeenCalled();
    });

    it('should redirect / to /catalog', async () => {
      isAuthenticated.set(true);
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/');

      expect(TestBed.inject(Router).url).toBe('/catalog');
    });

    it('should render the remote account portal when signed in', async () => {
      isAuthenticated.set(true);
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/account');

      expect(TestBed.inject(Router).url).toBe('/account');
      expect(harness.routeNativeElement?.textContent).toContain('remote works');
      expect(auth.login).not.toHaveBeenCalled();
    });

    it('should block /account and start login when signed out', async () => {
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/account');

      expect(TestBed.inject(Router).url).not.toBe('/account');
      expect(auth.login).toHaveBeenCalledOnce();
    });

    it('should render the booking remote without signing in', async () => {
      const harness = await RouterTestingHarness.create();

      await harness.navigateByUrl('/book');

      expect(TestBed.inject(Router).url).toBe('/book');
      expect(loadRemoteModule).toHaveBeenCalledWith('short-term-booking', './Routes');
      expect(auth.login).not.toHaveBeenCalled();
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

  describe('accessibility (axe)', () => {
    it('should have no violations on the forbidden page', async () => {
      TestBed.configureTestingModule({
        providers: [provideRouter(appRoutes), { provide: AuthService, useValue: { isAuthenticated: signal(false), login: vi.fn() } }],
      });
      const harness = await RouterTestingHarness.create();
      await harness.navigateByUrl('/forbidden', Forbidden);
      expect(await a11yViolations(harness.fixture.nativeElement)).toEqual([]);
    });
  });
});
