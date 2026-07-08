import {
  CategoryRepository,
  ProductRepository,
  UserRepository,
  CustomerRepository,
  TransactionRepository,
} from "../repositories";
import { AuthService, ProductService, LoyaltyService, TransactionService } from "../services";

const categoryRepository = new CategoryRepository();
const productRepository = new ProductRepository();
const userRepository = new UserRepository();
const customerRepository = new CustomerRepository();
const transactionRepository = new TransactionRepository();

export const authService = new AuthService(userRepository);
export const productService = new ProductService(productRepository, categoryRepository);
export const loyaltyService = new LoyaltyService(customerRepository);
export const transactionService = new TransactionService(
  productRepository,
  transactionRepository,
  loyaltyService
);
