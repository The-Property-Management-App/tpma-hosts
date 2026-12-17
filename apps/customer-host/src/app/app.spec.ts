import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterOutlet } from '@angular/router';
import { By } from '@angular/platform-browser';
import { AuthService, TpmaUser } from '@tpma/auth';
import { FeatureFlagsService } from '@tpma/flags';
import { OrgThemeService, TpmaBadge, TpmaButton } from '@tpma/ui';
import { App } from './app';
import axe from 'axe-core';


/** Runs axe's WCAG 2.x A/AA rules; color-contrast is off because jsdom has no layout. */
async function a11yViolations(el: Element): Promise<string[]> {
  const { violations } = await axe.run(el, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    rules: { 'color-contrast': { enabled: false } },
  });
  return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
}

describe('App', () => {
  let component: App;
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;
  let theme: OrgThemeService;
  let user: WritableSignal<TpmaUser | null>;
  let entitlements: WritableSignal<ReadonlySet<string>>;
  let auth: {
    user: WritableSignal<TpmaUser | null>;
    entitlements: WritableSignal<ReadonlySet<string>>;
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
      entitlements,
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
    it('should not render a badge, even when the user has orgs', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      expect(badge()).toBeNull();
    });
  });

  describe('nav links', () => {
    it('should always show the catalog link, even when signed out', () => {
      expect(links()).toEqual([['Catalog', '/catalog']]);
    });

    it('should not show My Account when signed out, even with entitlements', async () => {
      await grant('*');
      expect(links()).toEqual([['Catalog', '/catalog']]);
    });

    it('should not show My Account when signed in without entitlements', async () => {
      await setUser(alice);
      expect(links()).toEqual([['Catalog', '/catalog']]);
    });

    it('should show My Account when signed in with any entitlement', async () => {
      await setUser(alice);
      await grant('lease:read');
      expect(links()).toEqual([
        ['Catalog', '/catalog'],
        ['My Account', '/account'],
      ]);
    });

    it('should show My Account with the wildcard entitlement', async () => {
      await setUser(alice);
      await grant('*');
      expect(links().map(([text]) => text)).toEqual(['Catalog', 'My Account']);
    });

    it('should hide My Account when entitlements are revoked', async () => {
      await setUser(alice);
      await grant('lease:read', 'statement:read');
      await grant();
      expect(links().map(([text]) => text)).toEqual(['Catalog']);
    });

    it('should hide My Account when the user signs out', async () => {
      await setUser(alice);
      await grant('lease:read');
      await setUser(null);
      expect(links().map(([text]) => text)).toEqual(['Catalog']);
    });

    it('should not add a Flags link, even with the wildcard entitlement', async () => {
      await setUser(alice);
      await grant('*', 'flags:manage');
      expect(links().map(([text]) => text)).not.toContain('Flags');
    });
  });

  describe('feature flags connection', () => {
    const connectedOrgs = () => flags.connectOrg.mock.calls.map(([org]) => org);

    it('should connect with null when signed out', () => {
      expect(connectedOrgs()).toEqual([null]);
    });

    it('should connect to the active org', async () => {
      theme.setOrg('acme');
      await render();
      expect(flags.connectOrg).toHaveBeenLastCalledWith('acme');
    });

    it('should stay on null when a user signs in', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      expect(connectedOrgs().every((org) => org === null)).toBe(true);
    });

    it('should reconnect when the active org changes', async () => {
      theme.setOrg('acme');
      await render();
      theme.setOrg('globex');
      await render();
      expect(flags.connectOrg).toHaveBeenLastCalledWith('globex');
    });

    it('should connect with null again when the active org is cleared', async () => {
      theme.setOrg('acme');
      await render();
      theme.setOrg(null);
      await render();
      expect(flags.connectOrg).toHaveBeenLastCalledWith(null);
    });

    it('should not reconnect when the active org is unchanged', async () => {
      theme.setOrg('acme');
      await render();
      const calls = flags.connectOrg.mock.calls.length;

      await setUser({ ...alice, orgs: ['globex'] });
      await grant('*');
      theme.setOrg('acme');
      await render();

      expect(flags.connectOrg).toHaveBeenCalledTimes(calls);
    });
  });

  describe('accessibility (axe)', () => {
    it('should have no violations when signed out', async () => {
      expect(await a11yViolations(element)).toEqual([]);
    });

    it('should have no violations when signed in with My Account shown', async () => {
      await setUser(alice);
      await grant('*');
      expect(await a11yViolations(element)).toEqual([]);
    });
  });
});
