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

  // Category filtering properties
  availableCategories: string[] = [];
  selectedCategory: string = '';
  currentSearchTerm: string = '';

  currentPage: number = 1;
  itemsPerPage: number = 9; 
  totalPages: number = 0;
  paginatedProducts: any[] = [];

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
      
      // Extract unique categories from products
      this.extractCategories();
      
      this.products.forEach(product => {
        this.quantities[product.id] = 1;
      });

      this.updatePagination();

      this.route.queryParams.subscribe(params => {
        if (params['category']) {
          const category = params['category'];
          this.selectedCategory = category;
          this.searchService.setSearchTerm(category);
        }
      });
    });

    this.searchService.searchTerm$.subscribe((term: string) => {
      this.filterProducts(term);
    });
  }

  extractCategories(): void {
    const categories = new Set<string>();
    this.products.forEach(product => {
      if (product.category && typeof product.category === 'string') {
        categories.add(product.category);
      }
    });
    this.availableCategories = Array.from(categories).sort();
  }

  onCategoryChange(category: string): void {
    this.selectedCategory = category;
    this.currentPage = 1;
    this.applyFilters();
  }

  clearFilters(): void {
    this.selectedCategory = '';
    this.currentSearchTerm = '';
    this.searchService.setSearchTerm('');
    this.filteredProducts = this.products;
    this.currentPage = 1;
    this.updatePagination();
  }

  applyFilters(): void {
    let filtered = this.products;

    // Apply category filter
    if (this.selectedCategory && this.selectedCategory !== '') {
      filtered = filtered.filter(product => 
        product.category === this.selectedCategory
      );
    }

    // Apply search term filter
    if (this.currentSearchTerm && this.currentSearchTerm.trim() !== '') {
      const lowerTerm = this.currentSearchTerm.toLowerCase();
      filtered = filtered.filter(product =>
        product &&
        typeof product === 'object' &&
        (
          (typeof product.title === 'string' && product.title.toLowerCase().includes(lowerTerm)) ||
          (typeof product.category === 'string' && product.category.toLowerCase().includes(lowerTerm))
        )
      );
    }

    this.filteredProducts = filtered;
    this.updatePagination();
  }

  filterProducts(term: string) {
    this.currentSearchTerm = term;
    
    if (!term) {
      this.filteredProducts = this.products;
    } else {
      const lowerTerm = term.toLowerCase();
      this.filteredProducts = this.products.filter(product =>
        product &&
        typeof product === 'object' &&
        (
          (typeof product.title === 'string' && product.title.toLowerCase().includes(lowerTerm)) ||
          (typeof product.category === 'string' && product.category.toLowerCase().includes(lowerTerm))
        )
      );
    }
    
    console.log('Filtered Products:', this.filteredProducts);
    console.log('Search Term:', term);
    console.log('Original Products:', this.products);
    
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredProducts.length / this.itemsPerPage);
    
    
    if (this.currentPage > this.totalPages) {
      this.currentPage = Math.max(1, this.totalPages);
    }
    
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedProducts = this.filteredProducts.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
      
      this.scrollToTop();
    }
  }

  goToPreviousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
      this.scrollToTop();
    }
  }

  goToNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
      this.scrollToTop();
    }
  }

  changeItemsPerPage(newSize: number): void {
    this.itemsPerPage = newSize;
    this.currentPage = 1; 
    this.updatePagination();
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(this.totalPages, startPage + maxVisiblePages - 1);
    
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  scrollToTop(): void {
    
    const element = document.querySelector('.container');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  updateQuantity(productId: number, newQuantity: number) {
    if (newQuantity >= 1) {
      this.quantities[productId] = newQuantity;
    }
  }

  
  isQuantityExceedingStock(product: any): boolean {
    const quantity = this.quantities[product.id] || 1;
    return quantity > (product.stock || 0);
  }

  addToCart(product: any) {
    const quantity = this.quantities[product.id] || 1;
    if (!this.isQuantityExceedingStock(product)) {
      this.cartService.addToCart(product, quantity);
      
      this.quantities[product.id] = 1;
    }
  }

  
  get startItem(): number {
    return (this.currentPage - 1) * this.itemsPerPage + 1;
  }

  get endItem(): number {
    return Math.min(this.currentPage * this.itemsPerPage, this.filteredProducts.length);
  }

  get totalItems(): number {
    return this.filteredProducts.length;
  }
}