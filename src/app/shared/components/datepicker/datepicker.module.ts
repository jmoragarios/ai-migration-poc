// Angular dependencies
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
// Components
import { DatepickerComponent } from './datepicker.component';
// Modules
import { CalendarModule } from "primeng/calendar";
import { DatepickerInputComponent } from './datepicker-input/datepicker-input.component';



@NgModule({
  declarations: [
    DatepickerComponent,
    DatepickerInputComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    CalendarModule,
    ReactiveFormsModule
  ],
  exports: [
    DatepickerComponent,
    CalendarModule
  ]
})
export class DatepickerModule { }
