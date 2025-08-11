import { Component, OnInit } from '@angular/core';
import { SearchService } from '../../service/search.service';
import { ProductService } from '../../service/product.service';
import { CartService } from '../../service/cart.service';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule, RouterModule],
  templateUrl: './product.component.html',
  styleUrl: './product.component.css',
})
export class ProductComponent implements OnInit {
  products: any[] = [];
  filteredProducts: any[] = [];
  quantities: { [key: number]: number } = {};

  constructor(
    private searchService: SearchService, 
    private productService: ProductService,
    private cartService: CartService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.productService.readAllProducts().subscribe((products: any) => {
      this.products = products;
      this.filteredProducts = products;
      // Initialize quantities for all products
      this.products.forEach(product => {
        this.quantities[product.id] = 1;
      });

      // Check for category query parameter AFTER products are loaded
      this.route.queryParams.subscribe(params => {
        if (params['category']) {
          const category = params['category'];
          // Set the search term to the category
          this.searchService.setSearchTerm(category);
        }
      });
    });

    // Subscribe to search term changes
    this.searchService.searchTerm$.subscribe((term: string) => {
      this.filterProducts(term);
    });
  }

  filterProducts(term: string) {
    if (!term) {
      this.filteredProducts = this.products;
      return;
    }
    const lowerTerm = term.toLowerCase();
    this.filteredProducts = this.products.filter(product =>
      product &&
      typeof product === 'object' &&
      (
        (typeof product.title === 'string' && product.title.toLowerCase().includes(lowerTerm)) ||
        (typeof product.category === 'string' && product.category.toLowerCase().includes(lowerTerm))
      )
    );
    console.log('Filtered Products:', this.filteredProducts);
    console.log('Search Term:', term);
    console.log('Original Products:', this.products);
  }

  updateQuantity(productId: number, newQuantity: number) {
    if (newQuantity >= 1) {
      this.quantities[productId] = newQuantity;
    }
  }

  // Add method to check if quantity exceeds stock for a specific product
  isQuantityExceedingStock(product: any): boolean {
    const quantity = this.quantities[product.id] || 1;
    return quantity > (product.stock || 0);
  }

  addToCart(product: any) {
    const quantity = this.quantities[product.id] || 1;
    if (!this.isQuantityExceedingStock(product)) {
      this.cartService.addToCart(product, quantity);
      // Reset quantity to 1 after adding to cart
      this.quantities[product.id] = 1;
    }
  }
}
