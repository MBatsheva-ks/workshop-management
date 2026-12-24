import { Component, signal, inject } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { Workshop } from './models/workshop';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag'; 
import { ReactiveFormsModule, FormBuilder, FormControl, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { CheckboxModule } from 'primeng/checkbox';
import { ToastModule } from 'primeng/toast';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';




@Component({
  imports: [
    ButtonModule, TableModule, TagModule,
    ReactiveFormsModule, DialogModule, InputTextModule,
    SelectModule, DatePickerModule, InputNumberModule, CheckboxModule,
    ToastModule, ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  protected readonly title = signal('workshop-management');

  workshopForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    category: ['', Validators.required],
    date: ['', Validators.required],
    maxParticipants: [1, [Validators.required, Validators.min(1)]],
    isActive: [true]
  });

  workshops: Workshop[] = [ 
    { 
  id: 1, 
  name: 'צילום למתחילות',
   category: 'art',
   date: '2027-01-15',
   maxParticipants: 20,
   isActive: true 
  },
    { 
      id: 2, 
      name: 'אפייה ביתית', 
      category: 'cooking', 
      date: '2027-02-02', 
      maxParticipants: 15, 
      isActive: true
     },
     { 
      id: 3, 
      name: 'ארגון זמן', 
      category: 'skills', 
      date: '2027-02-18', 
      maxParticipants: 25, 
      isActive: false 
    } ,
    { 
  id: 4, 
  name: 'בישול ',
   category: 'cooking',
   date: '2027-02-15',
   maxParticipants: 10,
   isActive: true 
  },
  {
  id: 5, 
  name: 'עיצוב בלונים ',
   category: 'design',
   date: '2027-03-15',
   maxParticipants: 30,
   isActive: false 
  }
  ];
  categories = [
  { label: 'אומנות', value: 'art' },
  { label: 'בישול', value: 'cooking' },
  { label: 'כישורי חיים', value: 'skills' },
  { label: 'עיצוב', value: 'design' }
];

statusOptions = [
  { label: 'פעילה', value: true },
  { label: 'לא פעילה', value: false }
];
statusFilter = new FormControl<boolean | null>(null);

dialogVisible = false;
isEditMode = false;
editingId?: number;

  get activeCount(): number { 
    return this.workshops.filter( workshop => workshop.isActive ).length;
  }

  get totalParticipants(): number {
    return this.workshops.reduce((sum, workshop) => sum + workshop.maxParticipants, 0);
  }

  daysUntil(date: string): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(date + 'T00:00:00');
    return Math.round((target.getTime() - today.getTime()) / 86_400_000);
  }

  askToDelete(workshop: Workshop): void {
    this.confirmationService.confirm({
      header: 'מחיקת סדנה',
      message: `האם למחוק את הסדנה "${workshop.name}"?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'מחיקה',
      rejectLabel: 'ביטול',
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary', outlined: true },
      accept: () => {
        this.workshops = this.workshops.filter(w => w.id !== workshop.id);
        this.messageService.add({
          severity: 'success',
          summary: 'הפעולה הצליחה',
          detail: 'הסדנה נמחקה'
        });
      }
    });
  }
 openAddDialog() {
  this.isEditMode = false;
  this.editingId = undefined;
  this.workshopForm.reset({
    name: '',
    category: '',
    date: '',
    maxParticipants: 1,
    isActive: true
  });
  this.dialogVisible = true;
}

openEditDialog(workshop: Workshop) {
  this.isEditMode = true;
  this.editingId = workshop.id;
  this.workshopForm.patchValue({ ...workshop, date: new Date(workshop.date + 'T00:00:00') as any });
  this.dialogVisible = true;
}
saveWorkshop(): void {
  if (this.workshopForm.invalid) {
    this.workshopForm.markAllAsTouched();
    return;
  }

  const value = this.workshopForm.getRawValue();
  const dateValue = value.date as unknown;
  let date = '';

  if (dateValue instanceof Date) {
    const year = dateValue.getFullYear();
    const month = String(dateValue.getMonth() + 1).padStart(2, '0');
    const day = String(dateValue.getDate()).padStart(2, '0');
    date = `${year}-${month}-${day}`;
  } else {
    date = String(dateValue ?? '');
  }

  if (this.isEditMode && this.editingId !== undefined) {
    const updated: Workshop = {
      id: this.editingId,
      name: String(value.name).trim(),
      category: String(value.category),
      date,
      maxParticipants: Number(value.maxParticipants),
      isActive: Boolean(value.isActive)
    };
    // מערך חדש כדי ש-p-table יזהה את השינוי
    this.workshops = this.workshops.map(workshop =>
      workshop.id === this.editingId ? updated : workshop
    );
  } else {
    const nextId = this.workshops.length
      ? Math.max(...this.workshops.map(workshop => workshop.id)) + 1
      : 1;

    this.workshops = [...this.workshops, {
      id: nextId,
      name: String(value.name).trim(),
      category: String(value.category),
      date,
      maxParticipants: Number(value.maxParticipants),
      isActive: Boolean(value.isActive)
    }];
  }

  this.messageService.add({
    severity: 'success',
    summary: 'הפעולה הצליחה',
    detail: this.isEditMode ? 'הסדנה עודכנה' : 'הסדנה נוספה'
  });

  this.dialogVisible = false;
  this.isEditMode = false;
  this.editingId = undefined;
  this.workshopForm.reset();
}
}



