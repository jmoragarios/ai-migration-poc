// Angular dependencies
import {
  AfterViewInit,
  Component,
  EventEmitter,
  forwardRef,
  Input,
  OnChanges, OnDestroy,
  Output, Renderer2,
  SimpleChanges,
  ViewChild, ViewContainerRef
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
// Vendors
import { Calendar } from 'primeng/calendar';
import * as dayjs from 'dayjs';
import { Subject, takeUntil } from 'rxjs';
//Components
import { DatepickerInputComponent } from './datepicker-input/datepicker-input.component';
// Services
// import { UtilsService } from '../../services';

@Component({
  selector: 'lib-datepicker',
  templateUrl: './datepicker.component.html',
  styleUrls: ['./datepicker.component.scss'],
  providers:[{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => DatepickerComponent),
    multi: true
  }]
})
export class DatepickerComponent implements ControlValueAccessor, OnChanges, AfterViewInit, OnDestroy {

  @ViewChild('calendar', {static:true}) calendarRef!: Calendar;

  @Input() icon: string = 'fas fa-calendar-alt';
  @Input() placeholder: string = 'Select Date & Time';
  @Input() dateFormat: string = 'dd-M-yy';
  @Input() showIcon: boolean = true;
  @Input() showTime: boolean = false;
  @Input() timeOnly: boolean = false;
  @Input() hourFormat: string = '24';
  @Input() minDate: Date | string | null = null;
  @Input() maxDate: Date | string | null = null;
  @Input() disabled: boolean = false;
  @Input() defaultDate: Date | string | null = null;
  @Input() required: boolean = false;
  @Input() id:  number | string | null = null;
  @Input() customClass: string = '';
  @Input() pickerType: string = '';
  @Input() readonlyInput: boolean = false;
  @Input() fixedSeconds: boolean = false;
  @Output() onSelectDate: EventEmitter<{target: {value:Date | string | null, id: number | string | null}}> = new EventEmitter();

  public value?: Date | string | null;
  public internalDate?: Date;
  public backupDate?: Date;
  public internalDefaultDate?: Date | null;
  public minDateValue: Date | null = null;
  public maxDateValue: Date | null = null;
  public readonly dateNow = new Date();
  public showOnFocus: boolean = false;
  public datepickerId: string = `lib-datepicker-${Math.floor(Math.random() * 1000) + 1}`;
  public onChange: (_: any) => void = (_: any) => {};
  public onTouched: () => void = () => {};
  public updateInput = new Subject<any>();
  public focusTimeout?: ReturnType<typeof setTimeout>;
  public configureInputTimeout?: ReturnType<typeof setTimeout>;
  public updateInputTimeout?: ReturnType<typeof setTimeout>;
  public conChangesTimeout?: ReturnType<typeof setTimeout>;
  public currentMinute?: number;
  public currentHour?: number;
  private unsubscribe: Subject<any> = new Subject();
  private isStringInput: boolean = true;

  constructor(
      private renderer: Renderer2,
      private viewContainerRef: ViewContainerRef,
      // private utilsService: UtilsService
  ) {
  }

  ngAfterViewInit(): void {
    this.focusTimeout = setTimeout(() => {
      this.showOnFocus = true;
    }, 100);

    const inputElement = this.calendarRef.inputfieldViewChild.nativeElement;
    inputElement.addEventListener('keydown', this.onKeyDown.bind(this));
  }

  ngOnDestroy(): void {
    this.unsubscribe.next(null);
    this.unsubscribe.complete();
    clearTimeout(this.focusTimeout);
    clearTimeout(this.updateInputTimeout);
    clearTimeout(this.configureInputTimeout);
    clearTimeout(this.conChangesTimeout);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['minDate']) {
      this.minDateValue = this.minDate ? this.parseDate(this.minDate) : null;
      if (this.minDateValue && this.internalDate && dayjs(this.minDateValue).isAfter(dayjs(this.internalDate))) {
        this.internalDate = this.minDateValue;
        this.conChangesTimeout = setTimeout(() => {
          this.onSet();
        }, 10);
      }
    }
    if (changes['maxDate']) {
      this.maxDateValue = this.maxDate ? this.parseDate(this.maxDate) : null;
      if (this.maxDateValue && this.internalDate && dayjs(this.maxDateValue).isBefore(dayjs(this.internalDate))) {
        this.internalDate = this.maxDateValue;
        this.conChangesTimeout = setTimeout(() => {
          this.onSet();
        }, 10);
      }
    }
    if (changes['defaultDate']) {
      this.internalDefaultDate = this.defaultDate ? this.parseDate(this.defaultDate) : undefined;
    }
    if (changes['pickerType']) {
      if (this.pickerType === 'calendar') {
        this.showTime = false;
        this.timeOnly = false;
      } else if (this.pickerType === 'timer') {
        this.timeOnly = true;
        this.showTime = true;
      } else if (this.pickerType === 'both') {
        this.showTime = true;
        this.timeOnly = false;
      }
    }
  }

  public updateChanges() {
    this.onChange(this.value);
  }

  public onSelect(event: Date) {
    if (this.showTime || this.timeOnly) {
      this.currentMinute = this.calendarRef.currentMinute;
      this.currentHour = this.calendarRef.currentHour;
      this.updateInput.next({});
      this.validateMinMaxDate();
    } else {
      this.emitDate(event);
    }
  }

  public emitDate(date: Date | null) {
    if (this.isStringInput) {
      this.value = this.formatDate(date);
    } else {
      this.value = date;
    }
    this.backupDate = date;
    this.onChange(this.value);
    this.onTouched();
    this.onSelectDate.emit({target: {value: this.value, id: this.id}});
  }

  public resetDate(){
    if (this.showTime || this.timeOnly) {
      this.internalDate = this.backupDate;
    }
  }

  public onCancel(): void {
    this.resetDate();
    this.calendarRef.hideOverlay();
  }

  public onSet(): void {
    if (!this.value && !this.internalDate) {
      this.internalDate = this.backupDate = dayjs().toDate();
    }
    if (this.currentMinute) this.internalDate?.setMinutes(this.currentMinute);
    if (this.currentHour) this.internalDate?.setHours(this.currentHour);
    this.emitDate(this.internalDate || new Date());
    this.calendarRef?.hideOverlay();
  }

  public onInput() {
    if (this.showTime || this.timeOnly) {
      this.updateInput.next({});
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  writeValue(obj: Date | string): void {
    if (obj) {
      if (typeof obj === 'string') {
        this.internalDate = this.backupDate = this.parseDate(obj);
        this.value = obj;
      } else {
        this.value = this.internalDate = this.backupDate = obj;
      }
      this.updateChanges();
    }
    else {
      this.internalDate = this.value = null;
    }
  }

  public onDatepickerShow(): void {
    this.configureInputTimeout = setTimeout(() => {
      this.calendarPositionConfiguration();
      this.includeInputComponent();
    }, 10);
  }

  private parseDate(value: Date | string): Date | null {
    if (!value) return null;

    if (typeof value === 'string') {
      this.isStringInput = true;
      if (this.showTime || this.timeOnly) {
        return dayjs(value, 'YYYY-MM-DD HH:mm:ss').toDate();
      }
      return dayjs(value, 'YYYY-MM-DD').toDate();
    }
    this.isStringInput = false;
    return value as Date;
  }

  private formatDate(date: Date | null): string | null {
    if (!date) return null;

    const fixedDate = this.fixedSeconds ? dayjs(date).second(0) : dayjs(date);

    if (this.showTime || this.timeOnly) {
      return fixedDate.format('YYYY-MM-DD HH:mm:ss');
    }

    return fixedDate.format('YYYY-MM-DD');
  }

  private onKeyDown(event: KeyboardEvent): void {
    const keyList = ['Tab', 'Escape', 'Enter'];

    if (event.key === 'Enter' && !this.value && !this.internalDate) {
      this.onSet();
    }
    else if (keyList.includes(event.key)) {
      this.validateInternalDateValue();
    }
  }

  public validateInternalDateValue(): void {
    const valueInputElement = this.calendarRef.inputfieldViewChild.nativeElement?.value;

    if (!valueInputElement?.length && this.value){
      this.value = this.internalDate = null;
      this.emitDate(this.internalDate);
      return;
    }

    if (!this.internalDate && !!this.backupDate) {
      if (typeof this.backupDate === 'string') {
        this.internalDate = this.parseDate(this.backupDate);
      } else {
        this.internalDate = this.backupDate;
      }
    }

    if (this.internalDate && this.backupDate) {
      this.backupDate = dayjs(this.internalDate).toDate();
    }

    if (!(this.showTime || this.timeOnly) && !this.internalDate !== !this.backupDate) {
      this.onSet();
    }

    if (this.showTime || this.timeOnly) {
      this.updateInputTimeout = setTimeout(() => {
        this.updateInput.next({})
      }, 100);

    }
  }

  public hourChange(event: number) {
    this.currentHour = event;
    this.internalDate?.setHours(this.currentHour);
    this.calendarRef.currentHour = this.currentHour;
    this.calendarRef.updateInputfield();
  }

  public minutesChange(event: number) {
    this.currentMinute = event;
    this.internalDate?.setMinutes(this.currentMinute);
    this.calendarRef.currentMinute = this.currentMinute;
    this.calendarRef.updateInputfield();
  }

  public validateMinMaxDate(): void {
    // const userTime = this.utilsService.getUserTime();
    const userTime = new Date();
    const evaluateDate = dayjs(userTime).hour(this.calendarRef.currentHour).minute(this.calendarRef.currentMinute);

    if (this.minDateValue && dayjs(this.minDateValue).isAfter(dayjs(this.internalDate))) {
      this.internalDate = new Date(this.minDateValue);
      this.updateTimeFromDate(this.internalDate);
    }

    if (this.maxDateValue && dayjs(this.maxDateValue).isBefore(dayjs(this.internalDate))) {
      this.internalDate = new Date(this.maxDateValue);
      this.updateTimeFromDate(this.internalDate);
    }

    if (this.minDateValue && !this.internalDate && dayjs(this.minDateValue).isAfter(evaluateDate)) {
      this.updateTimeFromDate(this.minDateValue);
    }

    if (this.maxDateValue && !this.internalDate && dayjs(this.maxDateValue).isBefore(evaluateDate)) {
      this.updateTimeFromDate(this.maxDateValue);
    }
  }

  private updateTimeFromDate(date: Date): void {
    this.currentHour = date.getHours();
    this.currentMinute = date.getMinutes();
    this.calendarRef.currentHour = this.currentHour;
    this.calendarRef.currentMinute = this.currentMinute;
    this.updateInput.next({});
  }

  public includeInputComponent(): void {
    if (this.showTime || this.timeOnly) {
      const classList = ['p-hour-picker', 'p-minute-picker'];

      classList.forEach((className) => {
        const maxValue = className === 'p-hour-picker' ? '23' : '59';
        const action = className === 'p-hour-picker' ? this.hourChange.bind(this) : this.minutesChange.bind(this);
       if (!this.internalDate) {
         const userTime = dayjs();
         const time = userTime.isBefore(this.minDateValue) ? dayjs(this.minDateValue) : userTime.isAfter(this.maxDateValue) ? dayjs(this.maxDateValue) : userTime;
         this.calendarRef.currentHour = this.currentHour = time.hour();
         this.calendarRef.currentMinute = this.currentMinute = time.minute();
        }
        const value = className === 'p-hour-picker' ? this.calendarRef.currentHour : this.calendarRef.currentMinute;
        this.inputConfiguration(className, value.toString(), maxValue, action);
      })

    }
  }

  public inputConfiguration(className: string, value: string, maxValue: string, action: (value: number) => void) {
    const div = document.querySelector(`.${className}`);
    const span = div?.querySelector('span');
    const componentRef = this.viewContainerRef.createComponent(DatepickerInputComponent);
    componentRef.instance.value = value;
    componentRef.instance.maxValue = maxValue;

    componentRef.instance.onChangeValue
        .pipe(takeUntil(this.unsubscribe))
        .subscribe((newValue: number) => {
      action(newValue);
    });

    componentRef.instance.onBlur
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.validateMinMaxDate();
      });

    this.updateInput
        .pipe(takeUntil(this.unsubscribe))
        .subscribe(() => {
      componentRef.instance.value = this.returnInputValue(className);
    });

    const inputContainer = componentRef.location.nativeElement;
    this.renderer.removeChild(div, span);
    this.renderer.insertBefore(div, inputContainer, span);
  }

  public returnInputValue(className: string): string {
    return className === 'p-hour-picker' ? this.calendarRef.currentHour.toString() : this.calendarRef.currentMinute.toString();
  }


  private calendarPositionConfiguration(): void {
    const datepicker = document.querySelector('.'+this.datepickerId) as HTMLElement;
    const input = this.calendarRef.containerViewChild.nativeElement.querySelector('.p-inputtext') as HTMLInputElement;
    datepicker.style.zIndex = '2000';

    if (datepicker && input) {
      const inputRect = input.getBoundingClientRect();
      const datepickerHeight = datepicker.clientHeight * 0.7;
      const windowsHeight = window.innerHeight;

      if (windowsHeight - inputRect.bottom < datepickerHeight) {
        datepicker.style.top = `${inputRect.top - datepickerHeight + window.scrollY}px`;
      } else {
        datepicker.style.top = `${inputRect.bottom + window.scrollY}px`;
      }

      datepicker.style.left = `${inputRect.left + window.scrollX}px`;
    }
  }
}
