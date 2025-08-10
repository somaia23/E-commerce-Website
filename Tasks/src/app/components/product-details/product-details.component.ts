import { Component, OnInit } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { ProductService } from "../../service/product.service";
import { CartService } from "../../service/cart.service";
import { CommonModule } from "@angular/common";
import { HttpClientModule } from "@angular/common/http";
import { FormsModule } from "@angular/forms";

@Component({
  selector: "app-product-details",
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: "./product-details.component.html",
  styleUrl: "./product-details.component.css",
})
export class ProductDetailsComponent implements OnInit {
  product: any;
  quantity: number = 1;
  isInWishlist: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get("id");
    this.productService.readProductById(id!).subscribe((product: any) => {
      this.product = product;
      this.checkWishlistStatus();
    });
  }

  updateQuantity(change: number) {
    const newQuantity = this.quantity + change;
    if (newQuantity >= 1 && newQuantity <= (this.product.stock || 99)) {
      this.quantity = newQuantity;
    }
  }

  // Add method to check if quantity exceeds stock
  isQuantityExceedingStock(): boolean {
    return this.quantity > (this.product?.stock || 0);
  }

  addToCart() {
    if (this.product && this.quantity > 0 && !this.isQuantityExceedingStock()) {
      this.cartService.addToCart(this.product, this.quantity);
      // Reset quantity after adding to cart
      this.quantity = 1;
      // You could add a toast notification here
      console.log(`Added ${this.quantity} ${this.product.title} to cart`);
    }
  }

  toggleWishlist() {
    this.isInWishlist = !this.isInWishlist;
    
    if (this.isInWishlist) {
      this.addToWishlist();
    } else {
      this.removeFromWishlist();
    }
  }

  private addToWishlist() {
    // Get existing wishlist from localStorage
    const wishlist = this.getWishlistFromStorage();
    if (!wishlist.find((item: any) => item.id === this.product.id)) {
      wishlist.push({
        id: this.product.id,
        title: this.product.title,
        price: this.product.price,
        thumbnail: this.product.thumbnail,
        category: this.product.category
      });
      this.saveWishlistToStorage(wishlist);
    }
  }

  private removeFromWishlist() {
    const wishlist = this.getWishlistFromStorage();
    const updatedWishlist = wishlist.filter((item: any) => item.id !== this.product.id);
    this.saveWishlistToStorage(updatedWishlist);
  }

  private checkWishlistStatus() {
    const wishlist = this.getWishlistFromStorage();
    this.isInWishlist = wishlist.some((item: any) => item.id === this.product.id);
  }

  private getWishlistFromStorage(): any[] {
    try {
      const wishlist = localStorage.getItem('wishlist');
      return wishlist ? JSON.parse(wishlist) : [];
    } catch (error) {
      console.warn('Error loading wishlist from storage:', error);
      return [];
    }
  }

  private saveWishlistToStorage(wishlist: any[]) {
    try {
      localStorage.setItem('wishlist', JSON.stringify(wishlist));
    } catch (error) {
      console.warn('Error saving wishlist to storage:', error);
    }
  }
}
