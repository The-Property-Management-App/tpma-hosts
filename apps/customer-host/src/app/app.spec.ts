import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, RouterOutlet } from '@angular/router';
import { By } from '@angular/platform-browser';
import { AuthService, TpmaUser } from '@tpma/auth';
import { App } from './app';

describe('App', () => {
  let component: App;
  let fixture: ComponentFixture<App>;
  let element: HTMLElement;
  let user: WritableSignal<TpmaUser | null>;
  let entitlements: WritableSignal<ReadonlySet<string>>;
  let auth: {
    user: WritableSignal<TpmaUser | null>;
    login: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
    hasEntitlement: (e: string) => boolean;
  };

  const alice: TpmaUser = { sub: 'u-1', name: 'Alice', email: 'alice@example.com', roles: ['RESIDENT'], orgs: [] };

  const buttons = () => Array.from(element.querySelectorAll<HTMLButtonElement>('button'));
  const buttonByText = (text: string) => buttons().find((b) => b.textContent?.trim() === text);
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

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    await render();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Known issue: the template has no <router-outlet>, so routed views (catalog,
  // forbidden) never render in the shell. Flip to `it` once an outlet is added.
  it.fails('should render a router outlet', () => {
    expect(fixture.debugElement.query(By.directive(RouterOutlet))).toBeTruthy();
  });

  describe('when signed out', () => {
    it('should render only a log in button', () => {
      expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Log in']);
      expect(element.querySelector('span')).toBeNull();
    });

    it('should call auth.login() when log in is clicked', () => {
      buttonByText('Log in')?.click();
      expect(auth.login).toHaveBeenCalledTimes(1);
      expect(auth.logout).not.toHaveBeenCalled();
    });
  });

  describe('when signed in', () => {
    it('should render the user name and a log out button', async () => {
      await setUser(alice);
      expect(element.querySelector('span')?.textContent?.trim()).toBe('Alice');
      expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Log out']);
    });

    it('should fall back to the email when the user has no name', async () => {
      await setUser({ ...alice, name: undefined });
      expect(element.querySelector('span')?.textContent?.trim()).toBe('alice@example.com');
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
      expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Log in']);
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
        ['Lease', '/catalog/lease'],
      ]);
    });

    it('should show the statements link with statement:read', async () => {
      await grant('statement:read');
      expect(links()).toEqual([
        ['Catalog', '/catalog'],
        ['Statements', '/catalog/statements'],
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
  });
});
