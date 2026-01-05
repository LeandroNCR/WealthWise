import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class DialogService {
    constructor(private dialog: MatDialog) { }

    confirm(data: ConfirmDialogData): Observable<boolean> {
        return this.dialog.open(ConfirmDialogComponent, {
            data,
            width: '400px',
            disableClose: true
        }).afterClosed();
    }
}
