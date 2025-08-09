import { Component, OnInit } from '@angular/core';
import { SearchService } from '../../service/search.service';
import { ProductService } from '../../service/product.service';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router'; // ✅ استيراد الراوتر لينك

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule, HttpClientModule, RouterModule], // ✅ إضافة RouterModule هنا
  templateUrl: './product.component.html',
  styleUrl: './product.component.css',
})
export class ProductComponent implements OnInit {
  products: any[] = [];
  filteredProducts: any[] = [];

  constructor(private searchService: SearchService, private productService: ProductService) {}

  ngOnInit() {
    this.productService.readAllProducts().subscribe((products: any) => {
      this.products = products;
      this.filteredProducts = products;
      console.log('📦 البيانات المستلمة من السيرفر:', this.filteredProducts);
    });
    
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
  }
}
