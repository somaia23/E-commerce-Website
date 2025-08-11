import { Component, OnInit } from '@angular/core';
import { SearchService } from '../../service/search.service';
import { ProductService } from '../../service/product.service';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, HttpClientModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  products: any[] = [];
  newArrivals: any[] = [];
  topSelling: any[] = [];
  loading: boolean = true;
  
  // Dynamic statistics
  stats = {
    brands: 0,
    products: 0,
    customers: 0
  };

  // Dynamic categories - will be populated from actual product data
  categories: any[] = [];

  constructor(
    private productService: ProductService,
    private searchService: SearchService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;
    this.productService.readAllProducts().subscribe({
      next: (products: any) => {
        this.products = products;
        
        // Get first 4 products for new arrivals section
        this.newArrivals = products.slice(0, 4);
        
        // Get top 4 highest-rated products for top selling section
        this.topSelling = this.getTopSellingProducts(products);
        
        // Calculate dynamic statistics
        this.calculateStats(products);
        
        // Generate categories from actual product data
        this.generateCategories(products);
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.loading = false;
      }
    });
  }

  getTopSellingProducts(products: any[]): any[] {
    // Sort products by rating (highest first) and take top 4
    return products
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, 4);
  }

  calculateStats(products: any[]) {
    // Calculate unique brands
    const uniqueBrands = new Set(products.map(p => p.brand || 'Unknown'));
    this.stats.brands = uniqueBrands.size;
    
    // Total products
    this.stats.products = products.length;
    
    // Simulate customer count based on product popularity
    this.stats.customers = Math.floor(products.reduce((sum, p) => sum + (p.rating * 1000), 0));
  }

  generateCategories(products: any[]) {
    // Get unique categories from products
    const categoryMap = new Map<string, { count: number, sampleImage: string }>();
    
    products.forEach(product => {
      if (product.category) {
        const category = product.category;
        if (categoryMap.has(category)) {
          categoryMap.get(category)!.count++;
        } else {
          categoryMap.set(category, { 
            count: 1, 
            sampleImage: product.thumbnail || '/assets/images/casual.webp'
          });
        }
      }
    });

    // Convert to array and sort by count (most popular first)
    const sortedCategories = Array.from(categoryMap.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 4); // Take top 4 categories

    // Create category objects with sample images from products
    this.categories = sortedCategories.map(([categoryName, data]) => ({
      name: categoryName,
      count: data.count,
      image: data.sampleImage
    }));
  }

  getCategoryImage(categoryName: string, index: number): string {
    // This method is no longer needed since we're using product images directly
    // Keeping it for backward compatibility but it won't be used
    return '/assets/images/casual.webp';
  }

  onShopNow() {
    this.router.navigate(['/product']);
  }

  onProductClick(productId: number) {
    this.router.navigate(['/product', productId]);
  }

  onCategoryClick(category: string) {
    this.router.navigate(['/product'], { 
      queryParams: { category: category }
    });
  }
}