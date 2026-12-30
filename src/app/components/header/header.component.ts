import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { LookupStateService, LookupStatus } from '../../services/lookup-state.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  isMenuOpen = false;
  lookupStatus$!: Observable<LookupStatus>;
  lookedUpPhoneDisplay$!: Observable<string | null>;

  constructor(private lookupState: LookupStateService, private router: Router) {}

  ngOnInit(): void {
    this.lookupStatus$ = this.lookupState.getStatus();
    this.lookedUpPhoneDisplay$ = this.lookupState.getLookedUpPhoneDisplay();
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  scrollToLookup(): void {
    this.closeMenu();
    const goLookup = () => {
      const section = document.getElementById('lookup-section');
      if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setTimeout(() => {
        const input = document.getElementById('lookup-input') as HTMLInputElement | null;
        input?.focus();
      }, 300);
    };

    if (this.router.url.split('?')[0] !== '/') {
      this.router.navigate(['/']).then(() => setTimeout(goLookup, 150));
      return;
    }
    goLookup();
  }

  scrollToFooter(): void {
    this.closeMenu();
    const contactInfo = document.getElementById('contact-info');
    if (contactInfo) {
      contactInfo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
