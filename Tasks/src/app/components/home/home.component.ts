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
  
  
  private productImageIndexes: { [productId: number]: number } = {};
  
  
  stats = {
    brands: 0,
    products: 0,
    customers: 0
  };

  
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
        
        
        this.newArrivals = products.filter((p:any) => p.category !== 'groceries' && p.images.length > 1).slice(0,8);
        
        
        this.topSelling = this.getTopSellingProducts(products);
        
        
        this.calculateStats(products);
        
        
        this.generateCategories(products);
        
        
        this.initializeImageIndexes(products);
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.loading = false;
      }
    });
  }

  getTopSellingProducts(products: any[]): any[] {
    
    const newArrivalIds = this.newArrivals.map(p => p.id);
    
    
    return products
      .filter(product => !newArrivalIds.includes(product.id) && product.category !== 'groceries' && product.images.length > 1)
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0,8 );
  }

  calculateStats(products: any[]) {
    
    const uniqueBrands = new Set(products.map(p => p.brand || 'Unknown'));
    this.stats.brands = uniqueBrands.size;
    
    
    this.stats.products = products.length;
    
    
    this.stats.customers = Math.floor(products.reduce((sum, p) => sum + (p.rating * 1000), 0));
  }

  generateCategories(products: any[]) {
    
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

    
    const sortedCategories = Array.from(categoryMap.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 4); 

    
    this.categories = sortedCategories.map(([categoryName, data]) => ({
      name: categoryName,
      count: data.count,
      image: data.sampleImage
    }));
  }

  getCategoryImage(categoryName: string, index: number): string {
    
    
    return '/assets/images/casual.webp';
  }

  
  initializeImageIndexes(products: any[]): void {
    products.forEach(product => {
      if (!(product.id in this.productImageIndexes)) {
        this.productImageIndexes[product.id] = 0;
      }
    });
  }

  
  getCurrentImage(product: any): string {
    if (!product.images || product.images.length === 0) {
      return product.thumbnail || '';
    }
    
    const currentIndex = this.getCurrentImageIndex(product);
    return product.images[currentIndex] || product.thumbnail || '';
  }

  
  getCurrentImageIndex(product: any): number {
    return this.productImageIndexes[product.id] || 0;
  }

  
  nextImage(event: Event, product: any): void {
    event.stopPropagation(); 
    
    if (!product.images || product.images.length <= 1) return;
    
    const currentIndex = this.getCurrentImageIndex(product);
    const nextIndex = Math.min(currentIndex + 1, product.images.length - 1);
    
    this.productImageIndexes[product.id] = nextIndex;
  }

  
  previousImage(event: Event, product: any): void {
    event.stopPropagation(); 
    
    if (!product.images || product.images.length <= 1) return;
    
    const currentIndex = this.getCurrentImageIndex(product);
    const prevIndex = Math.max(currentIndex - 1, 0);
    
    this.productImageIndexes[product.id] = prevIndex;
  }

  
  setCurrentImage(event: Event, product: any, index: number): void {
    event.stopPropagation(); 
    
    if (!product.images || index < 0 || index >= product.images.length) return;
    
    this.productImageIndexes[product.id] = index;
  }

  
  resetImageIndexes(): void {
    this.productImageIndexes = {};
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