import { Component, OnInit } from '@angular/core';
import { SearchService } from '../../service/search.service';
import { ProductService } from '../../service/product.service';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  products: any[] = [];
  filteredProducts: any[] = [];

  constructor(private searchService: SearchService, private productService: ProductService) {}

  ngOnInit() {
    this.productService.readAllProducts().subscribe((products: any) => {
      this.products = products;
      this.filteredProducts = products;
      console.log('Fetched products:', this.products);
    });
    this.searchService.searchTerm$.subscribe((term: string) => {
      console.log('Search term:', term);
      this.filterProducts(term);
      console.log('Filtered products:', this.filteredProducts);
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
  }
}
