import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterOutlet } from '@angular/router';
import { By } from '@angular/platform-browser';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { MatSelectHarness } from '@angular/material/select/testing';
import { AuthService, TpmaUser } from '@tpma/auth';
import { FeatureFlagsService } from '@tpma/flags';
import { OrgThemeService } from '@tpma/ui';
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
    login: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
    hasEntitlement: (e: string) => boolean;
  };
  let flags: { connectOrg: ReturnType<typeof vi.fn> };

  const alice: TpmaUser = { sub: 'u-1', name: 'Alice', email: 'alice@example.com', roles: ['MANAGER'], orgs: [] };

  const buttons = () => Array.from(element.querySelectorAll<HTMLButtonElement>('button'));
  const buttonText = () => buttons().map((b) => b.textContent?.trim());
  const buttonByText = (text: string) => buttons().find((b) => b.textContent?.trim() === text);
  const userLabel = () => element.querySelector('span.text-sm');
  const brand = () => element.querySelector<HTMLAnchorElement>('mat-toolbar > div > a');
  const chip = () => element.querySelector('mat-chip');
  const orgSelect = () => element.querySelector('mat-select');
  const openOrgOptions = async () => {
    const select = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatSelectHarness);
    await select.open();
    return { select, options: Array.from(document.querySelectorAll<HTMLElement>('mat-option')) };
  };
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

  it('should render a toolbar with a brand link to /ops', () => {
    expect(element.querySelector('mat-toolbar')).toBeTruthy();
    expect(brand()?.textContent?.trim()).toBe('TPMA Admin');
    expect(brand()?.getAttribute('href')).toBe('/ops');
  });

  describe('when signed out', () => {
    it('should render only a log in button', () => {
      expect(buttonText()).toEqual(['Log in']);
      expect(userLabel()).toBeNull();
    });

    it('should style the log in button as a material flat button', () => {
      expect(buttonByText('Log in')?.hasAttribute('mat-flat-button')).toBe(true);
    });

    it('should call auth.login() when log in is clicked', () => {
      buttonByText('Log in')?.click();
      expect(auth.login).toHaveBeenCalledTimes(1);
      expect(auth.logout).not.toHaveBeenCalled();
    });

    it('should not render any org control', () => {
      expect(chip()).toBeNull();
      expect(orgSelect()).toBeNull();
    });

    it('should clear the active org', () => {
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

    it('should style the log out button as a material stroked button', async () => {
      await setUser(alice);
      expect(buttonByText('Log out')?.hasAttribute('mat-stroked-button')).toBe(true);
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

  describe('org switcher', () => {
    it('should render no org control when the user has no orgs', async () => {
      await setUser(alice);
      expect(chip()).toBeNull();
      expect(orgSelect()).toBeNull();
      expect(theme.activeOrg()).toBeNull();
    });

    it('should show a chip for a single org and make it active', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      expect(chip()?.textContent?.trim()).toBe('acme');
      expect(orgSelect()).toBeNull();
      expect(theme.activeOrg()).toBe('acme');
      expect(document.documentElement.dataset['org']).toBe('acme');
    });

    it('should show a select for multiple orgs and default to the first', async () => {
      await setUser({ ...alice, orgs: ['acme', 'globex'] });
      expect(chip()).toBeNull();
      expect(orgSelect()?.getAttribute('aria-label')).toBe('Active organization');
      expect(theme.activeOrg()).toBe('acme');

      const select = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatSelectHarness);
      expect(await select.getValueText()).toBe('acme');
    });

    it('should list every org as an option', async () => {
      await setUser({ ...alice, orgs: ['acme', 'globex', 'initech'] });
      const { options } = await openOrgOptions();
      expect(options.map((o) => o.textContent?.trim())).toEqual(['acme', 'globex', 'initech']);
    });

    it('should set the active org when another org is selected', async () => {
      await setUser({ ...alice, orgs: ['acme', 'globex'] });
      const setOrg = vi.spyOn(theme, 'setOrg');
      const { select, options } = await openOrgOptions();

      options.find((o) => o.textContent?.trim() === 'globex')?.click();
      await render();

      expect(setOrg).toHaveBeenCalledWith('globex');
      expect(theme.activeOrg()).toBe('globex');
      expect(document.documentElement.dataset['org']).toBe('globex');
      expect(await select.getValueText()).toBe('globex');
    });

    it('should follow the user when orgs change', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      await setUser({ ...alice, orgs: ['globex'] });
      expect(theme.activeOrg()).toBe('globex');
      expect(chip()?.textContent?.trim()).toBe('globex');
    });

    it('should clear the active org and its control when the user signs out', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      await setUser(null);
      expect(theme.activeOrg()).toBeNull();
      expect(document.documentElement.dataset['org']).toBeUndefined();
      expect(chip()).toBeNull();
    });
  });

  describe('nav links', () => {
    it('should show no links without entitlements', () => {
      expect(links()).toEqual([]);
    });

    it.each([
      ['property:read', 'Ops', '/ops'],
      ['maintenance:read', 'Service', '/ops/maintenance'],
      ['reports:read', 'Reports', '/ops/reports'],
      ['flags:manage', 'Flags', '/ops/flags'],
      ['account:read', 'Accounts', '/ops/accounts'],
    ])('should show only the link gated by %s', async (entitlement, text, href) => {
      await grant(entitlement);
      expect(links()).toEqual([[text, href]]);
    });

    it('should show every link with all entitlements, in order', async () => {
      await grant('property:read', 'maintenance:read', 'reports:read', 'flags:manage', 'account:read');
      expect(links().map(([text]) => text)).toEqual(['Ops', 'Service', 'Reports', 'Flags', 'Accounts']);
    });

    it('should show every link with the wildcard entitlement', async () => {
      await grant('*');
      expect(links().map(([text]) => text)).toEqual(['Ops', 'Service', 'Reports', 'Flags', 'Accounts']);
    });

    it('should style nav links as material buttons', async () => {
      await grant('*');
      const anchors = Array.from(element.querySelectorAll('nav a'));
      expect(anchors.every((a) => a.hasAttribute('mat-button'))).toBe(true);
    });

    it('should ignore unrelated entitlements', async () => {
      await grant('catalog:read', 'maintenance:create');
      expect(links()).toEqual([]);
    });

    it('should not show the Service link for maintenance:update alone', async () => {
      await grant('maintenance:update');
      expect(links()).toEqual([]);
    });

    it('should show Service for employee entitlements', async () => {
      await grant('property:read', 'maintenance:update', 'maintenance:read', 'account:read');
      expect(links().map(([text]) => text)).toEqual(['Ops', 'Service', 'Accounts']);
    });

    it('should mark the Service link with routerLinkActive', async () => {
      await grant('maintenance:read');
      const service = element.querySelector('nav a');
      expect(service?.textContent?.trim()).toBe('Service');
      expect(service?.getAttribute('routerLinkActive')).toBe('font-bold');
    });

    it('should hide gated links when entitlements are revoked', async () => {
      await grant('*');
      await grant();
      expect(links()).toEqual([]);
    });

    it('should not show the Flags link for read-only manager entitlements', async () => {
      await grant('property:read', 'reports:read');
      expect(links().map(([text]) => text)).toEqual(['Ops', 'Reports']);
    });

    // The Flags link, unlike the others, has no routerLinkActive, so it is never
    // highlighted. Recorded as current behavior.
    it('should not mark the Flags link with routerLinkActive', async () => {
      await grant('*');
      const flagsLink = Array.from(element.querySelectorAll('nav a')).find(
        (a) => a.textContent?.trim() === 'Flags',
      );
      expect(flagsLink?.hasAttribute('routerLinkActive')).toBe(false);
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

    it('should reconnect when another org is picked in the switcher', async () => {
      await setUser({ ...alice, orgs: ['acme', 'globex'] });
      const { options } = await openOrgOptions();

      options.find((o) => o.textContent?.trim() === 'globex')?.click();
      await render();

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

  describe('accessibility (axe)', () => {
    it('should have no violations when signed out', async () => {
      expect(await a11yViolations(element)).toEqual([]);
    });

    it('should have no violations when signed in with every nav link', async () => {
      await setUser({ ...alice, orgs: ['acme'] });
      await grant('*');
      expect(await a11yViolations(element)).toEqual([]);
    });

    it('should have no violations with the org switcher shown', async () => {
      await setUser({ ...alice, orgs: ['acme', 'globex'] });
      expect(await a11yViolations(element)).toEqual([]);
    });
  });
});
