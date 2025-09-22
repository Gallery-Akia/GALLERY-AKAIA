import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import adminRoutes from "./adminRoutes";

export async function registerRoutes(app: Express): Promise<Server> {
  // Admin routes
  app.use("/api/admin", adminRoutes);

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
