import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import adminRoutes from "./adminRoutes";

export async function registerRoutes(app: Express): Promise<Server> {
  // Admin routes
  app.use("/api/admin", adminRoutes);

  // Public routes for fabric types and colors (no auth required)
  app.get("/api/fabric-types", async (req, res) => {
    try {
      const fabricTypes = await storage.getAllFabricTypes();
      res.json(fabricTypes);
    } catch (error) {
      console.error("Error fetching fabric types:", error);
      res.status(500).json({ error: "Failed to fetch fabric types" });
    }
  });

  app.get("/api/fabric-colors", async (req, res) => {
    try {
      const fabricColors = await storage.getAllFabricColors();
      res.json(fabricColors);
    } catch (error) {
      console.error("Error fetching fabric colors:", error);
      res.status(500).json({ error: "Failed to fetch fabric colors" });
    }
  });

  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getAllCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  // Product routes
  app.get("/api/products/:category", async (req, res) => {
    try {
      const category = req.params.category;
      const products = await storage.getProductsByCategory(category);
      res.json(products);
    } catch (error) {
      console.error("Error fetching products by category:", error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getAllProducts();
      res.json(products);
    } catch (error) {
      console.error("Error fetching all products:", error);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  // Consultation routes
  app.post("/api/consultations", async (req, res) => {
    try {
      const consultationData = req.body;
      console.log("Received consultation request:", consultationData);
      
      const consultation = await storage.createConsultation(consultationData);
      res.json({ success: true, consultation });
    } catch (error) {
      console.error("Error creating consultation:", error);
      res.status(500).json({ error: "Failed to create consultation" });
    }
  });

  app.get("/api/consultations/:id", async (req, res) => {
    try {
      const consultation = await storage.getConsultation(req.params.id);
      if (!consultation) {
        return res.status(404).json({ error: "Consultation not found" });
      }
      res.json(consultation);
    } catch (error) {
      console.error("Error fetching consultation:", error);
      res.status(500).json({ error: "Failed to fetch consultation" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
