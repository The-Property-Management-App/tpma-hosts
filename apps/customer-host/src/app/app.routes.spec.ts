import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { loadRemoteModule } from '@angular-architects/native-federation';
import { appRoutes } from './app.routes';
import { SignIn } from './sign-in/sign-in';

@Component({ selector: 'tpma-remote-stub', template: '<p>remote works</p>' })
class RemoteStub {}

vi.mock('@angular-architects/native-federation', () => ({
  loadRemoteModule: vi.fn(),
}));

const REMOTE = 'property-catalog';
const REMOTE_PATH = 'catalog';

describe('appRoutes', () => {
  const loadRemoteModuleMock = vi.mocked(loadRemoteModule);

  beforeEach(() => {
    loadRemoteModuleMock.mockReset();
    loadRemoteModuleMock.mockResolvedValue({
      appRoutes: [{ path: '', component: RemoteStub }],
    });
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
  });

  describe('configuration', () => {
    it('should define sign-in, root redirect, and remote routes', () => {
      expect(appRoutes.map((r) => r.path)).toEqual(['sign-in', '', REMOTE_PATH]);
    });

    it('should map sign-in to the SignIn component', () => {
      expect(appRoutes.find((r) => r.path === 'sign-in')?.component).toBe(SignIn);
    });

    it('should redirect the empty path to sign-in with a full path match', () => {
      const root = appRoutes.find((r) => r.path === '');
      expect(root?.redirectTo).toBe('sign-in');
      expect(root?.pathMatch).toBe('full');
    });

    it(`should lazy load the ${REMOTE_PATH} route`, () => {
      expect(appRoutes.find((r) => r.path === REMOTE_PATH)?.loadChildren).toBeTypeOf('function');
    });

    it('should not load any remote until its route is visited', () => {
      expect(loadRemoteModuleMock).not.toHaveBeenCalled();
    });
  });

  describe('navigation', () => {
    it('should redirect / to /sign-in and render SignIn', async () => {
      const harness = await RouterTestingHarness.create();
      const activated = await harness.navigateByUrl('/', SignIn);

      expect(activated).toBeInstanceOf(SignIn);
      expect(TestBed.inject(Router).url).toBe('/sign-in');
    });

    it('should render SignIn at /sign-in', async () => {
      const harness = await RouterTestingHarness.create();
      const activated = await harness.navigateByUrl('/sign-in', SignIn);

      expect(activated).toBeInstanceOf(SignIn);
    });

    it(`should load the ${REMOTE} remote's routes at /${REMOTE_PATH}`, async () => {
      const harness = await RouterTestingHarness.create();
      const activated = await harness.navigateByUrl(`/${REMOTE_PATH}`, RemoteStub);

      expect(loadRemoteModuleMock).toHaveBeenCalledExactlyOnceWith(REMOTE, './Routes');
      expect(activated).toBeInstanceOf(RemoteStub);
      expect(harness.routeNativeElement?.textContent).toContain('remote works');
    });

    it(`should reject navigation to /${REMOTE_PATH} when the remote fails to load`, async () => {
      loadRemoteModuleMock.mockRejectedValue(new Error('remote unavailable'));
      const harness = await RouterTestingHarness.create();

      await expect(harness.navigateByUrl(`/${REMOTE_PATH}`)).rejects.toThrow('remote unavailable');
    });

    it('should reject navigation to an unknown url', async () => {
      const harness = await RouterTestingHarness.create();

      await expect(harness.navigateByUrl('/does-not-exist')).rejects.toThrow(/Cannot match any routes/);
    });
  });
});
