import { Component, Input } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TaskService } from '../../Services/task.service';
import { ToastrService } from 'ngx-toastr';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-task-grid',
  templateUrl: './task-grid.component.html',
  styleUrl: './task-grid.component.css'
})
export class TaskGridComponent {
    @Input() tasks: any[] = [];
  submitted = false;
    loading = false;
    error = '';
    editTasks: any = null;
    searchTerm: string = '';
    sortBy: string = '';
    sortDirection: number = 1;
    pageSize: number = 5; // Number of items per page
    currentPage: number = 1; // Current page number
    // Define task as a FormGroup
    task: FormGroup;

      constructor(private fb: FormBuilder, private api: TaskService, private tostr: ToastrService) { }

        ngOnInit() {
    // Initialize the form group with form controls
  }

   LoadData() {
    this.task = this.fb.group({
      Id: [this.editTasks.id],
      Title: [this.editTasks.title],
      Description: [this.editTasks.description],
      DueDate: [this.convertToDate(this.editTasks.dueDate)]
    });
  }

   convertToDate(dateString: string): string {
    // Assuming dateString is in the format "yyyy-MM-ddTHH:mm:ss"
    const date = new Date(dateString);
    return date.toISOString().split('T')[0]; // Convert date to "yyyy-MM-dd" format
  }



  // Edit Selected Record
  onEdit(id: number) {
    this.loading = true;
    this.api.getTask(id).subscribe(result => {
      this.editTasks = Object.assign([], result);
      this.LoadData();
      this.loading = false;
    });
  }

  // Delete the Selected Record
  onDelete(id: number) {
    if (confirm('Are You Sure To Delete This Record?')) {
      this.api.deleteask(id).subscribe(
        result => {
          this.tostr.success("Delete Task Successfully");
          this.GetTasks();
        },
        (error: HttpErrorResponse) => {
          this.loading = false;
        }
      );
    }
  }

  // Approve the Selected Record
  onComplete(id: number) {
    if (confirm('Are You Sure To Complete This Record?')) {
      this.api.completetask(id).subscribe(
        result => {
          this.tostr.success("Complete Task Successfully");
          this.GetTasks();
        },
        (error: HttpErrorResponse) => {
          this.loading = false;
        }
      );
    }
  }

    GetTasks() {
    this.loading = true;
    this.api.getsaveTaskAll().subscribe(result => {
      this.tasks = Object.assign([], result);
      this.loading = false;
    });
  }



  filterTasks() {
    // Filter tasks based on search term and sort
    let filteredTasks = this.tasks.filter(task =>
      task.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      task.dueDate.toLowerCase().includes(this.searchTerm.toLowerCase())
    ).sort((a, b) => {
      if (this.sortBy && a[this.sortBy] > b[this.sortBy]) {
        return this.sortDirection;
      } else if (this.sortBy && a[this.sortBy] < b[this.sortBy]) {
        return -this.sortDirection;
      }
      return 0;
    });

    // Pagination logic
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return filteredTasks.slice(startIndex, endIndex);
  }

  // Function to toggle sorting order
  toggleSortOrder() {
    this.sortDirection = -this.sortDirection;
  }

  getTotalPages(): number {
    const totalTasks = this.tasks.length;
    const totalPages = Math.ceil(totalTasks / this.pageSize);
    return totalPages;
  }

  onPageChange(pageNumber: number) {
    this.currentPage = pageNumber;
  }



}
