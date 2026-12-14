import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterOutlet } from '@angular/router';
import { By } from '@angular/platform-browser';
import { AuthService, TpmaUser } from '@tpma/auth';
import { FeatureFlagsService } from '@tpma/flags';
import { OrgThemeService, TpmaBadge, TpmaButton } from '@tpma/ui';
import { App } from './app';

describe('App', () => {
  let component: App;
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;
  let theme: OrgThemeService;
  let user: WritableSignal<TpmaUser | null>;
  let entitlements: WritableSignal<ReadonlySet<string>>;
  let auth: {
    user: WritableSignal<TpmaUser | null>;
    login: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
    hasEntitlement: (e: string) => boolean;
  };
  let flags: { connectOrg: ReturnType<typeof vi.fn> };

  const alice: TpmaUser = { sub: 'u-1', name: 'Alice', email: 'alice@example.com', roles: ['RESIDENT'], orgs: [] };

  const buttons = () => Array.from(element.querySelectorAll<HTMLButtonElement>('button'));
  const buttonText = () => buttons().map((b) => b.textContent?.trim());
  const buttonByText = (text: string) => buttons().find((b) => b.textContent?.trim() === text);
  const userLabel = () => element.querySelector('span.text-sm');
  const brand = () => element.querySelector<HTMLAnchorElement>('header a');
  const badge = () => fixture.debugElement.query(By.directive(TpmaBadge));
  const links = () =>
    Array.from(element.querySelectorAll<HTMLAnchorElement>('nav a')).map((a) => [
      a.textContent?.trim(),
      a.getAttribute('href'),
    ]);

  const render = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
  };
  const setUser = async (u: TpmaUser | null) => {
    user.set(u);
    await render();
  };
  const grant = async (...e: string[]) => {
    entitlements.set(new Set(e));
    await render();
  };

  beforeEach(async () => {
    user = signal<TpmaUser | null>(null);
    entitlements = signal<ReadonlySet<string>>(new Set());
    auth = {
      user,
      login: vi.fn(),
      logout: vi.fn(),
      hasEntitlement: (e) => entitlements().has('*') || entitlements().has(e),
    };

    // Stubbed so signing in with an org doesn't open real HTTP/websocket connections.
    flags = { connectOrg: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: FeatureFlagsService, useValue: flags },
      ],
    }).compileComponents();

    theme = TestBed.inject(OrgThemeService);
    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    await render();
  });

  afterEach(() => {
    delete document.documentElement.dataset['org'];
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render a router outlet inside main', () => {
    const outlet = fixture.debugElement.query(By.directive(RouterOutlet));
    expect(outlet).toBeTruthy();
    expect(outlet.nativeElement.parentElement?.tagName).toBe('MAIN');
  });

  it('should render a brand link to /catalog', () => {
    expect(brand()?.textContent?.trim()).toBe('TPMA');
    expect(brand()?.getAttribute('href')).toBe('/catalog');
  });

  describe('when signed out', () => {
    it('should render only a log in button', () => {
      expect(buttonText()).toEqual(['Log in']);
      expect(userLabel()).toBeNull();
    });

    it('should style the log in button as a primary tpma button', () => {
      const button = fixture.debugElement.query(By.directive(TpmaButton));
      expect(button.injector.get(TpmaButton).variant()).toBe('primary');
      expect(button.nativeElement.classList).toContain('tpma-btn');
      expect(button.nativeElement.getAttribute('data-variant')).toBe('primary');
    });

    it('should call auth.login() when log in is clicked', () => {
      buttonByText('Log in')?.click();
      expect(auth.login).toHaveBeenCalledTimes(1);
      expect(auth.logout).not.toHaveBeenCalled();
    });

    it('should not render an org badge and clear the active org', () => {
      expect(badge()).toBeNull();
      expect(theme.activeOrg()).toBeNull();
      expect(document.documentElement.dataset['org']).toBeUndefined();
    });
  });

  describe('when signed in', () => {
    it('should render the user name and a log out button', async () => {
      await setUser(alice);
      expect(userLabel()?.textContent?.trim()).toBe('Alice');
      expect(buttonText()).toEqual(['Log out']);
    });

    it('should style the log out button as a secondary tpma button', async () => {
      await setUser(alice);
      const button = buttonByText('Log out');
      expect(button?.classList).toContain('tpma-btn');
      expect(button?.getAttribute('data-variant')).toBe('secondary');
    });

    it('should fall back to the email when the user has no name', async () => {
      await setUser({ ...alice, name: undefined });
      expect(userLabel()?.textContent?.trim()).toBe('alice@example.com');
    });

    it('should call auth.logout() when log out is clicked', async () => {
      await setUser(alice);
      buttonByText('Log out')?.click();
      expect(auth.logout).toHaveBeenCalledTimes(1);
      expect(auth.login).not.toHaveBeenCalled();
    });

    it('should switch back to the log in button when the user is cleared', async () => {
      await setUser(alice);
      await setUser(null);
      expect(buttonText()).toEqual(['Log in']);
      expect(userLabel()).toBeNull();
    });
  });

  describe('org badge', () => {
    it('should not render a badge when the user has no orgs', async () => {
      await setUser(alice);
      expect(badge()).toBeNull();
      expect(theme.activeOrg()).toBeNull();
    });

    it('should render the org in a primary badge and make it active', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      expect(badge().nativeElement.textContent.trim()).toBe('acme');
      expect(badge().componentInstance.variant()).toBe('primary');
      expect(theme.activeOrg()).toBe('acme');
      expect(document.documentElement.dataset['org']).toBe('acme');
    });

    it('should use the first org when the user has several', async () => {
      await setUser({ ...alice, orgs: ['acme', 'globex'] });
      expect(fixture.debugElement.queryAll(By.directive(TpmaBadge))).toHaveLength(1);
      expect(badge().nativeElement.textContent.trim()).toBe('acme');
      expect(theme.activeOrg()).toBe('acme');
    });

    it('should follow the user when orgs change', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      await setUser({ ...alice, orgs: ['globex'] });
      expect(badge().nativeElement.textContent.trim()).toBe('globex');
      expect(theme.activeOrg()).toBe('globex');
    });

    it('should clear the badge and active org when the user signs out', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      await setUser(null);
      expect(badge()).toBeNull();
      expect(theme.activeOrg()).toBeNull();
      expect(document.documentElement.dataset['org']).toBeUndefined();
    });
  });

  describe('nav links', () => {
    it('should always show the catalog link, even when signed out', () => {
      expect(links()).toEqual([['Catalog', '/catalog']]);
    });

    it('should show the lease link with lease:read', async () => {
      await grant('lease:read');
      expect(links()).toEqual([
        ['Catalog', '/catalog'],
        ['Lease', '/account/lease'],
      ]);
    });

    it('should show the statements link with statement:read', async () => {
      await grant('statement:read');
      expect(links()).toEqual([
        ['Catalog', '/catalog'],
        ['Statements', '/account/statements'],
      ]);
    });

    it('should show every link with both entitlements', async () => {
      await grant('lease:read', 'statement:read');
      expect(links().map(([text]) => text)).toEqual(['Catalog', 'Lease', 'Statements']);
    });

    it('should show every link with the wildcard entitlement', async () => {
      await grant('*');
      expect(links().map(([text]) => text)).toEqual(['Catalog', 'Lease', 'Statements']);
    });

    it('should ignore unrelated entitlements', async () => {
      await grant('catalog:read', 'payment:create');
      expect(links().map(([text]) => text)).toEqual(['Catalog']);
    });

    it('should hide gated links when entitlements are revoked', async () => {
      await grant('lease:read', 'statement:read');
      await grant();
      expect(links().map(([text]) => text)).toEqual(['Catalog']);
    });

    it('should not add a Flags link, even with the wildcard entitlement', async () => {
      await grant('*', 'flags:manage');
      expect(links().map(([text]) => text)).not.toContain('Flags');
    });
  });

  describe('feature flags connection', () => {
    const connectedOrgs = () => flags.connectOrg.mock.calls.map(([org]) => org);

    it('should connect with null when signed out', () => {
      expect(connectedOrgs()).toEqual([null]);
    });

    it('should connect to the active org when the user signs in', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      expect(flags.connectOrg).toHaveBeenLastCalledWith('acme');
    });

    it('should stay on null when the signed-in user has no orgs', async () => {
      await setUser(alice);
      expect(connectedOrgs().every((org) => org === null)).toBe(true);
    });

    it('should connect to the first org when the user has several', async () => {
      await setUser({ ...alice, orgs: ['acme', 'globex'] });
      expect(flags.connectOrg).toHaveBeenLastCalledWith('acme');
      expect(connectedOrgs()).not.toContain('globex');
    });

    it('should reconnect when the user\'s org changes', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      await setUser({ ...alice, orgs: ['globex'] });
      expect(flags.connectOrg).toHaveBeenLastCalledWith('globex');
    });

    it('should reconnect when the org is changed through the theme service', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      theme.setOrg('initech');
      await render();
      expect(flags.connectOrg).toHaveBeenLastCalledWith('initech');
    });

    it('should connect with null again when the user signs out', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      await setUser(null);
      expect(flags.connectOrg).toHaveBeenLastCalledWith(null);
    });

    it('should not reconnect when the active org is unchanged', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      const calls = flags.connectOrg.mock.calls.length;

      await setUser({ ...alice, name: 'Alice B', orgs: ['acme'] });
      await grant('*');

      expect(flags.connectOrg).toHaveBeenCalledTimes(calls);
    });
  });
});
