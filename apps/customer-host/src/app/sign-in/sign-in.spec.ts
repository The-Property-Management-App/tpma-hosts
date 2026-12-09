import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SignIn } from './sign-in';

describe('SignIn', () => {
  let component: SignIn;
  let fixture: ComponentFixture<SignIn>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignIn]
    }).compileComponents();

    fixture = TestBed.createComponent(SignIn);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the sign in heading', () => {
    expect(element.querySelector('h1')?.textContent?.trim()).toBe('Sign in');
  });

  it('should render the placeholder message', () => {
    expect(element.querySelector('p')?.textContent).toContain('Placeholder. Keycloak sign-in comes later.');
  });

  it('should render a disabled sign in button', () => {
    const button = element.querySelector<HTMLButtonElement>('button');
    expect(button?.type).toBe('button');
    expect(button?.textContent?.trim()).toBe('Sign in');
    expect(button?.disabled).toBe(true);
  });
});
