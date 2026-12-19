import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})

export class SharedDataService {

    private dataSubject = new BehaviorSubject<any[]>([]);

    data$: Observable<any[]> = this.dataSubject.asObservable();

    // Store data
    setData(data: any[]): void {
        this.dataSubject.next(data);
    }

    // Get current data
    getData(): any[] {
        return this.dataSubject.getValue();
    }

    // Clear data
    clearData(): void {
        this.dataSubject.next([]);
    }
}