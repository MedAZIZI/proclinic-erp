import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'hospitalFilter',
  standalone: true
})
export class HospitalFilterPipe implements PipeTransform {

  transform(items: any[], search: string): any[] {
    if (!items) return [];
    if (!search) return items;

    const term = search.toLowerCase();

    return items.filter(h =>
      (h.reason ?? '').toLowerCase().includes(term) ||
      (h.doctor ?? '').toLowerCase().includes(term)
    );
  }
}
