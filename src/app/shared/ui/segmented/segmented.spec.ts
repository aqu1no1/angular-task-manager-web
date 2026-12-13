import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { Segmented } from './segmented';

@Component({
  imports: [ReactiveFormsModule, Segmented],
  template: `<app-segmented label="Prioridade" [formControl]="control" [options]="options" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly control = new FormControl('Medium');
  readonly options = [
    { value: 'Low', label: 'Baixa' },
    { value: 'Medium', label: 'Média' },
  ];
}

describe('Segmented', () => {
  it('marca a opção do formulário e devolve a escolhida', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const radios = () =>
      Array.from(fixture.nativeElement.querySelectorAll('input')) as HTMLInputElement[];
    expect(radios().map((radio) => radio.checked)).toEqual([false, true]);

    radios()[0].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.control.value).toBe('Low');
    expect(radios().map((radio) => radio.checked)).toEqual([true, false]);
  });

  it('desabilita o grupo com o formulário', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.control.disable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('fieldset').disabled).toBe(true);
  });
});
