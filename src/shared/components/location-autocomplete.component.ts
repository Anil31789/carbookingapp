import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ElementRef, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { LocationService } from '../../core/services/location.service';
import { LocationSearchResult } from '../../core/models/location.models';

@Component({
  selector: 'app-location-autocomplete',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="custom-input-group" (click)="$event.stopPropagation()">
      <label *ngIf="label">{{ label }}</label>
      <div class="input-wrapper">
        <span class="material-icons-outlined prefix-icon" [class]="iconClass">{{ icon }}</span>
        
        <input 
          type="text" 
          [placeholder]="placeholder" 
          [(ngModel)]="inputValue" 
          (ngModelChange)="onInputChange($event)"
          (focus)="onInputFocus()"
          (blur)="onInputBlur()"
          (keydown)="onKeyDown($event)"
          required
          class="search-input"
          autocomplete="off" />
      </div>

      <!-- Autocomplete Dropdown List -->
      <div class="autocomplete-dropdown glass-panel" *ngIf="showDropdown && filteredLocations.length > 0">
        <div 
          *ngFor="let loc of filteredLocations; let i = index" 
          class="dropdown-item" 
          [class.active]="i === activeIndex"
          (mouseenter)="activeIndex = i"
          (mousedown)="$event.preventDefault(); selectLocation(loc)">
          <span class="material-icons-outlined location-pin-icon">location_on</span>
          <div class="city-meta">
            <span class="city-name">{{ getLocTitle(loc) }}</span>
            <span class="state-name">{{ getLocSubtitle(loc) }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .custom-input-group {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 100%;
    }

    label {
      font-size: 0.72rem;
      font-weight: 700;
      color: hsl(var(--text-tertiary));
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 2px;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      border: 1px solid hsl(var(--border-light));
      border-radius: var(--border-radius-sm);
      padding: 10px 14px;
      background-color: hsl(var(--bg-primary));
      transition: var(--transition-smooth);

      &:focus-within {
        border-color: var(--color-primary);
        box-shadow: 0 0 0 3px rgba(10, 132, 255, 0.15);
      }
    }

    .search-input {
      border: none;
      background: none;
      outline: none;
      font-size: 0.95rem;
      font-weight: 600;
      color: hsl(var(--text-primary));
      padding: 0;
      width: 100%;
      height: 22px;
      
      &::placeholder {
        color: hsl(var(--text-tertiary));
        font-weight: 500;
      }
    }

    .prefix-icon {
      font-size: 20px;
      color: hsl(var(--text-tertiary));
      margin-right: 10px;
      
      &.text-primary {
        color: var(--color-primary);
      }

      &.text-secondary {
        color: var(--color-secondary);
      }
    }

    /* Dropdown suggestions container */
    .autocomplete-dropdown {
      position: absolute;
      top: calc(100% + 6px);
      left: 0;
      right: 0;
      max-height: 220px;
      overflow-y: auto;
      border-radius: var(--border-radius-sm);
      border: 1px solid hsl(var(--border-light));
      z-index: 1000;
      display: flex;
      flex-direction: column;
      padding: 6px 0 !important; /* Overriding global glass-panel padding */
      box-shadow: var(--shadow-lg);
      background-color: hsl(var(--bg-primary));
      animation: dropdownFade 0.2s ease-out forwards;
    }

    @keyframes dropdownFade {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 16px;
      cursor: pointer;
      transition: var(--transition-smooth);

      &.active {
        background-color: hsl(var(--bg-secondary));
        .location-pin-icon {
          color: var(--color-primary);
        }
      }
    }

    .location-pin-icon {
      font-size: 18px;
      color: hsl(var(--text-tertiary));
      transition: var(--transition-smooth);
    }

    .city-meta {
      display: flex;
      flex-direction: column;
      gap: 2px;
      width: 100%;
      overflow: hidden;
    }

    .city-name {
      font-size: 0.88rem;
      font-weight: 700;
      color: hsl(var(--text-primary));
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }

    .state-name {
      font-size: 0.72rem;
      color: hsl(var(--text-secondary));
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }
  `]
})
export class LocationAutocompleteComponent implements OnInit, OnChanges {
  @Input() label = '';
  @Input() placeholder = 'Search location...';
  @Input() value = '';
  @Input() icon = 'place';
  @Input() iconClass = '';

  @Output() valueChange = new EventEmitter<string>();
  @Output() locationSelected = new EventEmitter<LocationSearchResult>();

  inputValue = '';
  showDropdown = false;
  filteredLocations: LocationSearchResult[] = [];
  activeIndex = -1;

  private locationService = inject(LocationService);
  private elementRef = inject(ElementRef);
  private searchSubject = new Subject<string>();

  // Popular Indian cities for fast one-click access when search input is empty
  private popularLocations: LocationSearchResult[] = [
    { placeName: 'Mumbai, Maharashtra', city: 'Mumbai', state: 'Maharashtra', country: 'India', latitude: 19.0760, longitude: 72.8777 },
    { placeName: 'Pune, Maharashtra', city: 'Pune', state: 'Maharashtra', country: 'India', latitude: 18.5204, longitude: 73.8567 },
    { placeName: 'Nagpur, Maharashtra', city: 'Nagpur', state: 'Maharashtra', country: 'India', latitude: 21.1458, longitude: 79.0882 },
    { placeName: 'Nashik, Maharashtra', city: 'Nashik', state: 'Maharashtra', country: 'India', latitude: 19.9975, longitude: 73.7898 },
    { placeName: 'Bangalore, Karnataka', city: 'Bangalore', state: 'Karnataka', country: 'India', latitude: 12.9716, longitude: 77.5946 },
    { placeName: 'Hyderabad, Telangana', city: 'Hyderabad', state: 'Telangana', country: 'India', latitude: 17.3850, longitude: 78.4867 }
  ];

  ngOnInit() {
    this.inputValue = this.value;

    // Set up debounced search stream
    this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      switchMap(query => {
        const trimmed = query.trim();
        if (trimmed.length < 3) {
          return of(trimmed.length === 0 ? this.popularLocations : []);
        }
        return this.locationService.search(trimmed).pipe(
          catchError(err => {
            console.error('Autocomplete search service error:', err);
            return of([]);
          })
        );
      })
    ).subscribe(results => {
      this.filteredLocations = results;
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['value']) {
      this.inputValue = changes['value'].currentValue || '';
    }
  }

  onInputChange(val: string) {
    this.inputValue = val;
    this.valueChange.emit(val);
    
    // Push update to debouncing stream
    this.searchSubject.next(val);
  }

  onInputFocus() {
    this.showDropdown = true;
    if (!this.inputValue || this.inputValue.trim().length < 3) {
      this.filteredLocations = this.popularLocations;
    }
  }

  onInputBlur() {
    // Timeout handles keyboard/mouse actions registers before dropdown closes
    setTimeout(() => {
      this.showDropdown = false;
    }, 200);
  }

  selectLocation(loc: LocationSearchResult) {
    this.inputValue = loc.placeName;
    this.valueChange.emit(loc.placeName);
    this.locationSelected.emit(loc);
    this.showDropdown = false;
    this.activeIndex = -1;
  }

  getLocTitle(loc: LocationSearchResult): string {
    if (!loc.placeName) return '';
    return loc.placeName.split(',')[0].trim();
  }

  getLocSubtitle(loc: LocationSearchResult): string {
    if (!loc.placeName) return '';
    const parts = loc.placeName.split(',');
    if (parts.length <= 1) return '';
    return parts.slice(1).join(',').trim();
  }

  // Keyboard Navigation Handling
  onKeyDown(event: KeyboardEvent) {
    if (!this.showDropdown) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        this.showDropdown = true;
        event.preventDefault();
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (this.filteredLocations.length > 0) {
          this.activeIndex = (this.activeIndex + 1) % this.filteredLocations.length;
          this.scrollActiveIntoView();
        }
        break;

      case 'ArrowUp':
        event.preventDefault();
        if (this.filteredLocations.length > 0) {
          this.activeIndex = this.activeIndex <= 0 ? this.filteredLocations.length - 1 : this.activeIndex - 1;
          this.scrollActiveIntoView();
        }
        break;

      case 'Enter':
        event.preventDefault();
        if (this.activeIndex >= 0 && this.activeIndex < this.filteredLocations.length) {
          this.selectLocation(this.filteredLocations[this.activeIndex]);
          (event.target as HTMLElement).blur();
        }
        break;

      case 'Escape':
        event.preventDefault();
        this.showDropdown = false;
        this.activeIndex = -1;
        break;
    }
  }

  // Helper method to scroll elements in dropdown container
  private scrollActiveIntoView() {
    setTimeout(() => {
      const dropdown = this.elementRef.nativeElement.querySelector('.autocomplete-dropdown');
      const activeItem = dropdown?.querySelector('.dropdown-item.active');
      if (dropdown && activeItem) {
        const dropdownHeight = dropdown.clientHeight;
        const itemTop = activeItem.offsetTop;
        const itemHeight = activeItem.clientHeight;

        if (itemTop + itemHeight > dropdown.scrollTop + dropdownHeight) {
          dropdown.scrollTop = itemTop + itemHeight - dropdownHeight;
        } else if (itemTop < dropdown.scrollTop) {
          dropdown.scrollTop = itemTop;
        }
      }
    }, 0);
  }

  // Close suggestions if clicked outside the component bounds
  @HostListener('document:click', ['$event'])
  clickOutside(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.showDropdown = false;
    }
  }
}
