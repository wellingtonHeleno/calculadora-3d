import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Calculadora3d } from './calculadora3d';

describe('Calculadora3d', () => {
  let component: Calculadora3d;
  let fixture: ComponentFixture<Calculadora3d>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Calculadora3d],
    }).compileComponents();

    fixture = TestBed.createComponent(Calculadora3d);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
