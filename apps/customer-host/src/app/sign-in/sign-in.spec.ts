import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SignIn } from './sign-in';

describe('SignIn', () => {
  let component: SignIn;
  let fixture: ComponentFixture<SignIn>;
  let element: HTMLElement;

  const card = () => element.querySelector('main section');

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

  it('should render the sign in card inside main', () => {
    expect(card()).toBeTruthy();
  });

  it('should render the sign in heading', () => {
    expect(card()?.querySelector('h1')?.textContent?.trim()).toBe('Sign in');
  });

  it('should render the placeholder message', () => {
    expect(card()?.querySelector('p')?.textContent).toContain('Placeholder. Keycloak sign-in comes later.');
  });

  it('should render a disabled sign in button', () => {
    const buttons = card()?.querySelectorAll<HTMLButtonElement>('button') ?? [];
    expect(buttons.length).toBe(1);
    const button = buttons[0];
    expect(button?.type).toBe('button');
    expect(button?.textContent?.trim()).toBe('Sign in');
    expect(button?.disabled).toBe(true);
  });
});
