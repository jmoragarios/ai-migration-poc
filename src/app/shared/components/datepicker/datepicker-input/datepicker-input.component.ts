import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'lib-datepicker-input',
  template: '<input type="text" maxlength="2" class="form-control date-input" [(ngModel)]="_value" (ngModelChange)="onChangeText($event)" (keypress)="preventInvalidCharacters($event)" (blur)="onBlurInput()">',
  styleUrls: ['./datepicker-input.component.scss']
})
export class DatepickerInputComponent {

  @Input() maxValue: string = '';
  @Input() set value(val: string) {
    this._value = this.formatInputValue(val);
  }
  @Output() onChangeValue: EventEmitter<number> = new EventEmitter();
  @Output() onBlur: EventEmitter<any> = new EventEmitter();

  get value(): string {
    return this._value;
  }
  public _value: string = '';
  public isTyping: boolean = false;

  public onChangeText(value: string): void {
    this.isTyping = true;
    let sanitizedValue = value.replace(/[^0-9]/g, '');

    if (sanitizedValue && parseInt(sanitizedValue, 10) > parseInt(this.maxValue)) {
      sanitizedValue = this.maxValue;
    }

    if (sanitizedValue) {
      this.value = sanitizedValue;
      this.onChangeValue.next(parseInt(sanitizedValue));
    } else {
      this.onChangeValue.next(0);
    }
  }

  public preventInvalidCharacters(event: KeyboardEvent): void {
    if(/[^0-9]$/.test(event.key)) {
      event.preventDefault();
    }
  }

  public formatInputValue(value: string): string {
    return value?.length < 2 && !this.isTyping ? `0${value}` : value;
  }

  public onBlurInput() {
    this.isTyping = false;
    this._value = this.formatInputValue(this._value);
    this.onBlur.next({});
  }

}
