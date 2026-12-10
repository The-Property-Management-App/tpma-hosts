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
  let auth: { user: WritableSignal<TpmaUser | null>; login: ReturnType<typeof vi.fn>; logout: ReturnType<typeof vi.fn> };

  const buttons = () => Array.from(element.querySelectorAll<HTMLButtonElement>('button'));
  const buttonByText = (text: string) => buttons().find((b) => b.textContent?.trim() === text);

  const setUser = async (u: TpmaUser | null) => {
    user.set(u);
    fixture.detectChanges();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    user = signal<TpmaUser | null>(null);
    auth = { user, login: vi.fn(), logout: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render a router outlet', () => {
    expect(fixture.debugElement.query(By.directive(RouterOutlet))).toBeTruthy();
  });

  describe('when signed out', () => {
    it('should render only a log in button', () => {
      expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Log in']);
      expect(element.querySelector(':scope > span')).toBeNull();
    });

    it('should style the log in button as a material flat button', () => {
      expect(buttonByText('Log in')?.hasAttribute('mat-flat-button')).toBe(true);
    });

    it('should call auth.login() when log in is clicked', () => {
      buttonByText('Log in')?.click();
      expect(auth.login).toHaveBeenCalledTimes(1);
    });
  });

  describe('when signed in', () => {
    const alice: TpmaUser = { sub: 'u-1', name: 'Alice', email: 'alice@example.com', roles: ['RESIDENT'], orgs: [] };

    it('should render the user name and a log out button', async () => {
      await setUser(alice);
      expect(element.querySelector(':scope > span')?.textContent?.trim()).toBe('Alice');
      expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Log out']);
    });

    it('should fall back to the email when the user has no name', async () => {
      await setUser({ ...alice, name: undefined });
      expect(element.querySelector(':scope > span')?.textContent?.trim()).toBe('alice@example.com');
    });

    it('should call auth.logout() when log out is clicked', async () => {
      await setUser(alice);
      buttonByText('Log out')?.click();
      expect(auth.logout).toHaveBeenCalledTimes(1);
    });

    it('should switch back to the log in button when the user is cleared', async () => {
      await setUser(alice);
      await setUser(null);
      expect(buttons().map((b) => b.textContent?.trim())).toEqual(['Log in']);
    });
  });
});
