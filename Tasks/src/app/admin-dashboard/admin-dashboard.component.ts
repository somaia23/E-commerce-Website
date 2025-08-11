import { Component, OnInit } from "@angular/core";
import { ProductService } from "../service/product.service";
import { CommonModule } from "@angular/common";
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";

@Component({
  selector: "app-admin-dashboard",
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: "./admin-dashboard.component.html",
  styleUrls: ["./admin-dashboard.component.css"],
})
export class AdminDashboardComponent implements OnInit {
  productId: number | null = null;
  products: any[] = [];
  successMsg: string = "";

  
  allProducts: any[] = []; 
  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalPages: number = 0;
  paginatedProducts: any[] = [];

  myForm = new FormGroup({
    title: new FormControl("", [Validators.required, Validators.minLength(3)]),
    description: new FormControl("", [
      Validators.required,
      Validators.minLength(5),
    ]),
    price: new FormControl("", [Validators.required, Validators.min(1)]),
    category: new FormControl("", [
      Validators.required,
      Validators.minLength(3),
    ]),
    stock: new FormControl("", [Validators.required, Validators.min(0)]),
    images: new FormControl("", [
      Validators.required,
      Validators.pattern(/^https?:\/\/.+/),
    ]),
  });

  allowedCategories = [
    "Beauty",
    "Fragrances",
    "Furniture",
    "Groceries",
    "Home Decoration",
    "Kitchen Accessories",
    "Laptops",
    "Mens Shirts",
    "Mens Shoes",
    "Mens Watches",
    "Mobile Accessories",
    "Motorcycle",
    "Skin Care",
    "Smartphones",
    "Sports Accessories",
    "Sunglasses",
    "Tablets",
    "Tops",
    "Vehicle",
    "Womens Bags",
    "Womens Dresses",
    "Womens Jewellery",
    "Womens Shoes",
    "Womens Watches",
  ];

  constructor(
    public service: ProductService,
    public activatedRoute: ActivatedRoute,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.loadAllProducts();

    this.activatedRoute.paramMap.subscribe((params) => {
      const idParam = params.get("id");
      this.productId = idParam ? +idParam : null;

      if (this.productId) {
        this.loadProduct(this.productId);
      } else {
        this.myForm.reset();
      }
    });
  }

  loadAllProducts(): void {
    this.service.readAllProducts().subscribe({
      next: (data: any) => {
        this.allProducts = data;
        this.products = data; 
        this.updatePagination();
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(this.allProducts.length / this.itemsPerPage);
    
    
    if (this.currentPage > this.totalPages) {
      this.currentPage = Math.max(1, this.totalPages);
    }
    
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedProducts = this.allProducts.slice(startIndex, endIndex);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  goToPreviousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  goToNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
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

  loadProduct(id: number): void {
    this.service.readProductById(id).subscribe({
      next: (data) => {
        this.myForm.patchValue(data);
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  onSubmit(form: FormGroup): void {
    if (form.valid) {
      const formData = form.value;
      console.log("formData", formData);

      if (this.productId) {
        this.service.updateProduct(formData, this.productId).subscribe({
          next: () => {
            this.successMsg = "Product updated successfully!";
            this.loadAllProducts();
            this.myForm.reset();
            this.productId = null;
            
            setTimeout(() => this.successMsg = "", 3000);
          },
          error: (err) => {
            console.log(err);
          },
        });
      } else {
        this.service.createProduct(formData).subscribe({
          next: (newProduct) => {
            this.successMsg = "Product added successfully!";
            this.loadAllProducts();
            this.myForm.reset();
            
            setTimeout(() => this.successMsg = "", 3000);
          },
          error: (err) => {
            console.log(err);
          },
        });
      }
    }
  }

  deleteBtnProduct(id: number): void {
    this.service.deleteProduct(id).subscribe({
      next: () => {
        
        this.allProducts = this.allProducts.filter((p) => p.id !== id);
        this.products = this.products.filter((p) => p.id !== id);
        this.updatePagination();
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  editProduct(id: number): void {
    this.productId = id;
    this.loadProduct(id);
  }

  get getName() {
    return this.myForm.get("title")!;
  }

  get getDescription() {
    return this.myForm.get("description")!;
  }

  get getPrice() {
    return this.myForm.get("price")!;
  }

  get getCategory() {
    return this.myForm.get("category")!;
  }

  get getQuantity() {
    return this.myForm.get("stock")!;
  }

  get getImage() {
    return this.myForm.get("images")!;
  }

  get isEditMode(): boolean {
    return this.productId !== null;
  }

  
  get startItem(): number {
    return (this.currentPage - 1) * this.itemsPerPage + 1;
  }

  get endItem(): number {
    return Math.min(this.currentPage * this.itemsPerPage, this.allProducts.length);
  }
}