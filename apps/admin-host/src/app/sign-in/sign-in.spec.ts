import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SignIn } from './sign-in';

describe('SignIn', () => {
  let component: SignIn;
  let fixture: ComponentFixture<SignIn>;
  let element: HTMLElement;

  const card = () => element.querySelector('main mat-card');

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

  it('should render the admin sign in title in a material card', () => {
    const title = card()?.querySelector('mat-card-header mat-card-title');
    expect(title?.textContent?.trim()).toBe('Admin sign in');
  });

  it('should render the placeholder message', () => {
    const content = card()?.querySelector('mat-card-content');
    expect(content?.textContent).toContain('Placeholder. Keycloak sign-in comes later.');
  });

  it('should render a disabled sign in button', () => {
    const buttons = card()?.querySelectorAll<HTMLButtonElement>('button') ?? [];
    expect(buttons.length).toBe(1);
    const button = card()?.querySelector<HTMLButtonElement>('mat-card-actions button');
    expect(button?.textContent?.trim()).toBe('Sign in');
    expect(button?.disabled).toBe(true);
  });
});
