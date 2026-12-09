import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { By } from '@angular/platform-browser';
import { App } from './app';
import { appRoutes } from './app.routes';
import { SignIn } from './sign-in/sign-in';

describe('App', () => {
  let component: App;
  let fixture: ComponentFixture<App>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(appRoutes)]
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render a router outlet', () => {
    expect(fixture.debugElement.query(By.directive(RouterOutlet))).toBeTruthy();
  });

  it('should redirect the empty path to sign-in', async () => {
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
});
