import { CommonModule } from "@angular/common";
import { Component, Output, EventEmitter } from "@angular/core";
import { RouterLink, RouterLinkActive, Router } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { SearchService } from "../../service/search.service";
import { CartService } from "../../service/cart.service";

@Component({
  selector: "app-navbar",
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule, FormsModule],
  templateUrl: "./navbar.component.html",
  styleUrl: "./navbar.component.css",
})
export class NavbarComponent {
  isAdmin: boolean = true;
  searchTerm: string = "";
  cartItemCount: number = 0;
  @Output() searchChanged = new EventEmitter<string>();

  constructor(
    private searchService: SearchService,
    private cartService: CartService,
    private router: Router
  ) {
    this.cartService.cartItems$.subscribe((items) => {
      this.cartItemCount = this.cartService.getCartItemCount();
    });
  }

  onSearchChange() {
    this.searchService.setSearchTerm(this.searchTerm);
    if (this.searchTerm.trim() && !this.router.url.includes("/product")) {
      this.router.navigate(["/product"]);
    }
  }

  onSearchSubmit(event: Event) {
    event.preventDefault();
    if (this.searchTerm.trim()) {
      this.router.navigate(["/product"]);
    }
  }

  // scrollToSection(id: string) {
  //   const el = document.getElementById(id);
  //   if (el) {
  //     const yOffset = -80; // adjust this to your navbar height (in px)
  //     const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
  //     window.scrollTo({ top: y, behavior: "smooth" });
  //   }
  // }

  scrollToSection(id: string) {
    if (this.router.url !== "/home") {
      // Navigate to home page first, then scroll
      this.router.navigate(["/home"]).then(() => {
        // Delay scrolling a little to ensure home page DOM is rendered
        setTimeout(() => {
          this.scrollToElement(id);
        }, 100);
      });
    } else {
      // Already on home page, scroll immediately
      this.scrollToElement(id);
    }
  }

  private scrollToElement(id: string) {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -75;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }
}
