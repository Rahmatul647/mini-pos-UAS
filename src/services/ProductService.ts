import { ProductRepository, CategoryRepository } from "../repositories";
import { Product, Category } from "../models";
import { NotFoundError, ValidationError } from "../errors";

export class ProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly categoryRepository: CategoryRepository
  ) {}

  public listProducts(): Product[] {
    return this.productRepository.findAll();
  }

  public listCategories(): Category[] {
    return this.categoryRepository.findAll();
  }

  public getProduct(id: number): Product {
    const product = this.productRepository.findById(id);
    if (!product) throw new NotFoundError("Produk", id);
    return product;
  }

  public createProduct(name: string, price: number, stock: number, categoryId: number): Product {
    const category = this.categoryRepository.findById(categoryId);
    if (!category) throw new NotFoundError("Kategori", categoryId);
    return this.productRepository.create(name, price, stock, categoryId);
  }

  public createCategory(name: string): Category {
    return this.categoryRepository.create(name);
  }

  public restockProduct(id: number, qty: number): Product {
    const product = this.getProduct(id);
    if (qty <= 0) throw new ValidationError("Jumlah restock harus lebih dari 0");
    product.addStock(qty);
    this.productRepository.update(product);
    return product;
  }
}
