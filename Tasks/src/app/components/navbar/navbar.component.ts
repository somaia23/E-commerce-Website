import { CommonModule } from '@angular/common';
import { Component, Output, EventEmitter } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SearchService } from '../../service/search.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule, FormsModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  isAdmin: boolean = true;
  searchTerm: string = '';
  @Output() searchChanged = new EventEmitter<string>();

  constructor(private searchService: SearchService) {}

  onSearchChange() {
    this.searchService.setSearchTerm(this.searchTerm);
  }
}
