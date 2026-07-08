import express from "express";
import path from "path";
import { authRoutes } from "./routes/authRoutes";
import { productRoutes, categoryRoutes } from "./routes/productRoutes";
import { customerRoutes } from "./routes/customerRoutes";
import { loyaltyRoutes } from "./routes/loyaltyRoutes";
import { transactionRoutes } from "./routes/transactionRoutes";
import { errorHandler } from "./errorHandler";

export function createServer(): express.Express {
  const app = express();
  app.use(express.json());

  app.use(express.static(path.join(process.cwd(), "renderer")));

  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/customers", customerRoutes);
  app.use("/api/loyalty", loyaltyRoutes);
  app.use("/api/transactions", transactionRoutes);

  app.use(errorHandler);
  return app;
}

if (require.main === module) {
  const app = createServer();
  const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
  app.listen(PORT, () => {
    console.log(`Mini POS server berjalan di http://localhost:${PORT}`);
  });
}
