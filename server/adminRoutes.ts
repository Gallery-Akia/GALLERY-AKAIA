import { Router, Request, Response } from "express";
import multer from "multer";
import { storage } from "./storage";

// Extend Request type to include file property
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

const router = Router();

// Middleware to check admin password
const checkAdminAuth = (req: Request, res: Response, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Admin authentication required' });
  }
  
  const token = authHeader.substring(7);
  const adminToken = process.env.ADMIN_TOKEN || '9980'; // Default fallback for development
  if (token !== adminToken) {
    return res.status(401).json({ error: 'Invalid admin credentials' });
  }
  
  next();
};

// Configure multer for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

// ImageKit configuration - will use environment variables
const getImageKitConfig = () => {
  return {
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT || "",
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY || "",
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY || "",
  };
};

// Auto-sync state management
let autoSyncState = {
  isActive: false,
  nextSyncTime: null as Date | null,
  syncTimer: null as NodeJS.Timeout | null,
  lastSyncStatus: ""
};

// Check if ImageKit configuration is available
const isImageKitConfigured = () => {
  const config = getImageKitConfig();
  return !!(config.privateKey && config.publicKey && config.urlEndpoint);
};

// Initialize auto-sync on server start
const initializeAutoSync = async () => {
  console.log("Initializing auto-sync system...");
  
  // Check if ImageKit is configured
  if (!isImageKitConfigured()) {
    console.log("ImageKit not configured - auto-sync will start when configuration is available");
    autoSyncState.lastSyncStatus = "Waiting for ImageKit configuration";
    return;
  }
  
  try {
    autoSyncState.isActive = true;
    autoSyncState.lastSyncStatus = "Auto-sync activated on startup";
    
    // Perform initial sync
    await syncImagesFromImageKit();
    
    console.log("Auto-sync system activated on startup");
  } catch (error) {
    console.error("Failed to initialize auto-sync:", error);
    autoSyncState.lastSyncStatus = `Failed to start auto-sync: ${error instanceof Error ? error.message : 'Unknown error'}`;
  }
  
  // Always schedule next sync if active, even if initial sync failed
  if (autoSyncState.isActive) {
    scheduleNextSync();
  }
};

// Call initialization (will be executed when this module is loaded)
setTimeout(initializeAutoSync, 2000); // Small delay to ensure server is ready

// Parse filename to extract product data
const parseFilename = async (filename: string) => {
  // Remove file extension
  const nameWithoutExt = filename.replace(/\.[^/.]+$/, "");
  
  // Expected format: category_price_description_randomNumbers
  const parts = nameWithoutExt.split('_');
  
  if (parts.length < 3) {
    return null;
  }
  
  const category = parts[0];
  
  // Get valid categories dynamically from storage
  const validCategories = await storage.getAllCategories();
  const validCategoryNames = validCategories.map(cat => cat.name);
  
  if (!validCategoryNames.includes(category)) {
    return null;
  }
  
  const price = parseInt(parts[1]) || 0;
  const description = parts.slice(2, -1).join(' ').replace(/_/g, ' ');
  
  if (!description.trim()) {
    return null;
  }
  
  return {
    category,
    price: price * 100, // Convert to cents
    description: description.trim()
  };
};

// Sync all images from ImageKit with pagination
const syncImagesFromImageKit = async () => {
  try {
    console.log("Starting ImageKit sync...");
    
    // Step 1: Delete ALL products from database first (fast cleanup)
    console.log("Removing all existing products...");
    const existingProducts = await storage.getAllProducts();
    const deletedCount = existingProducts.length;
    
    // Delete all products in parallel for speed
    await Promise.all(
      existingProducts.map(product => storage.deleteProduct(product.id))
    );
    console.log(`Deleted ${deletedCount} products`);
    
    // Step 2: Fetch all files from ImageKit with pagination
    let allFiles: any[] = [];
    let skip = 0;
    const limit = 100;
    let hasMore = true;
    
    while (hasMore) {
      const searchResponse = await makeImageKitRequest(
        `https://api.imagekit.io/v1/files?limit=${limit}&skip=${skip}`,
        { method: "GET" }
      );
      
      if (!searchResponse.ok) {
        throw new Error("Failed to fetch files from ImageKit");
      }
      
      const files = await searchResponse.json();
      allFiles = allFiles.concat(files);
      
      if (files.length < limit) {
        hasMore = false;
      } else {
        skip += limit;
      }
      
      // Add delay between requests to respect rate limits
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    console.log(`Found ${allFiles.length} files in ImageKit`);
    
    // Step 3: Create products for all valid files
    let syncedCount = 0;
    let skippedCount = 0;
    
    // Parse all filenames first
    const validFiles = [];
    for (const file of allFiles) {
      const parsedData = await parseFilename(file.name);
      
      if (parsedData) {
        validFiles.push({ file, parsedData });
      } else {
        skippedCount++;
      }
    }
    
    // Create all products in parallel for speed
    await Promise.all(
      validFiles.map(async ({ file, parsedData }) => {
        await storage.createProduct({
          name: parsedData.description,
          category: parsedData.category,
          description: parsedData.description,
          price: parsedData.price,
          imageUrl: file.url
        });
        console.log(`Created product: ${parsedData.description} (${parsedData.category})`);
      })
    );
    
    syncedCount = validFiles.length;
    
    const statusMessage = `Sync completed: ${syncedCount} products created, ${deletedCount} deleted, ${skippedCount} skipped`;
    autoSyncState.lastSyncStatus = statusMessage;
    console.log(statusMessage);
    
    return { success: true, syncedCount, deletedCount, skippedCount, message: statusMessage };
    
  } catch (error) {
    const errorMessage = `Sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
    autoSyncState.lastSyncStatus = errorMessage;
    console.error(errorMessage);
    throw error;
  }
};

// Schedule next sync with random delay
const scheduleNextSync = () => {
  if (autoSyncState.syncTimer) {
    clearTimeout(autoSyncState.syncTimer);
  }
  
  // Random time between 1-5 minutes (60000-300000 ms)
  const randomDelay = Math.floor(Math.random() * (300000 - 60000 + 1)) + 60000;
  autoSyncState.nextSyncTime = new Date(Date.now() + randomDelay);
  
  autoSyncState.syncTimer = setTimeout(async () => {
    if (autoSyncState.isActive) {
      try {
        await syncImagesFromImageKit();
      } catch (error) {
        console.error("Auto-sync error:", error);
      }
      
      // Schedule next sync if still active
      if (autoSyncState.isActive) {
        scheduleNextSync();
      }
    }
  }, randomDelay);
  
  console.log(`Next sync scheduled for: ${autoSyncState.nextSyncTime?.toISOString()}`);
};

// Helper function to make ImageKit API calls
const makeImageKitRequest = async (url: string, options: RequestInit) => {
  const config = getImageKitConfig();
  
  if (!config.privateKey || !config.publicKey || !config.urlEndpoint) {
    throw new Error("ImageKit configuration missing. Please set IMAGEKIT_URL_ENDPOINT, IMAGEKIT_PUBLIC_KEY, and IMAGEKIT_PRIVATE_KEY environment variables.");
  }

  const auth = Buffer.from(`${config.privateKey}:`).toString('base64');
  
  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Basic ${auth}`,
    },
  });
};

// Remove image endpoint
router.delete("/remove-image", checkAdminAuth, async (req, res) => {
  try {
    const { category, imageName } = req.body;
    
    if (!category || !imageName) {
      return res.status(400).json({ error: "Category and image name are required" });
    }

    // Sanitize the image name server-side to remove query parameters and file extensions
    const sanitizedImageName = imageName
      .split('?')[0]  // Remove query parameters
      .split('.')[0]; // Remove file extension

    console.log(`Admin: Removing image "${sanitizedImageName}" (original: "${imageName}") from category ${category}`);

    // Single robust search strategy using exact name match
    const searchResponse = await makeImageKitRequest(
      "https://api.imagekit.io/v1/files?searchQuery=name=" + encodeURIComponent(sanitizedImageName),
      { method: "GET" }
    );
    
    if (!searchResponse.ok) {
      throw new Error("Failed to search for image in ImageKit");
    }

    const searchResults = await searchResponse.json();
    
    if (searchResults.length === 0) {
      console.log(`No files found matching "${sanitizedImageName}" in category "${category}"`);
      return res.status(404).json({ 
        error: "Image not found",
        details: `No files found matching "${sanitizedImageName}" in ImageKit`
      });
    }

    console.log(`Found ${searchResults.length} file(s) matching "${sanitizedImageName}"`);

    // Delete each matching file from ImageKit and track their URLs
    let deletedCount = 0;
    const errors: string[] = [];
    const deletedUrls: string[] = [];
    
    for (const file of searchResults) {
      const deleteResponse = await makeImageKitRequest(
        `https://api.imagekit.io/v1/files/${file.fileId}`,
        {
          method: "DELETE",
        }
      );

      if (deleteResponse.ok) {
        deletedCount++;
        deletedUrls.push(file.url);
        console.log(`Successfully deleted file: ${file.name} (ID: ${file.fileId})`);
      } else {
        const errorMsg = `Failed to delete file ${file.fileId}: ${file.name}`;
        console.error(errorMsg);
        errors.push(errorMsg);
      }
    }

    // Delete products from database that use the deleted ImageKit URLs
    let deletedProductsCount = 0;
    if (deletedUrls.length > 0) {
      const allProducts = await storage.getAllProducts();
      for (const product of allProducts) {
        if (deletedUrls.includes(product.imageUrl)) {
          await storage.deleteProduct(product.id);
          deletedProductsCount++;
          console.log(`Deleted product from database: ${product.name} (image URL: ${product.imageUrl})`);
        }
      }
    }

    const response: any = { 
      success: deletedCount > 0, 
      message: `Removed ${deletedCount} file(s) from ImageKit and ${deletedProductsCount} product(s) from database`,
      deletedCount: deletedCount,
      deletedProductsCount: deletedProductsCount
    };
    
    if (errors.length > 0) {
      response.warnings = errors;
    }
    
    res.json(response);

  } catch (error) {
    console.error("Error removing image:", error);
    res.status(500).json({ 
      error: "Failed to remove image", 
      details: error instanceof Error ? error.message : "Unknown error" 
    });
  }
});

// Add image endpoint
router.post("/add-image", checkAdminAuth, upload.single("file"), async (req: MulterRequest, res: Response) => {
  try {
    const { fileName, category, price, description } = req.body;
    const file = req.file;

    if (!file || !fileName || !category || !description) {
      return res.status(400).json({ error: "File, fileName, category, and description are required" });
    }

    console.log(`Admin: Adding image ${fileName} to category ${category}`);

    // Upload to ImageKit
    const formData = new FormData();
    // Remove file extension from fileName to avoid duplication
    const fileNameWithoutExt = fileName.replace(/\.[^/.]+$/, "");
    formData.append("file", new Blob([file.buffer]), file.originalname);
    formData.append("fileName", fileNameWithoutExt);
    formData.append("folder", `/furniture/${category}`);
    
    // Add tags for easier management
    const tags = [category, "admin-uploaded"];
    if (price && price !== "0") {
      tags.push(`price-${price}`);
    }
    formData.append("tags", tags.join(","));

    const uploadResponse = await makeImageKitRequest(
      "https://upload.imagekit.io/api/v1/files/upload",
      {
        method: "POST",
        body: formData,
      }
    );

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      throw new Error(`ImageKit upload failed: ${errorText}`);
    }

    const uploadResult = await uploadResponse.json();

    res.json({
      success: true,
      fileName: uploadResult.name,
      url: uploadResult.url,
      fileId: uploadResult.fileId,
      message: "Image uploaded successfully"
    });

  } catch (error) {
    console.error("Error uploading image:", error);
    res.status(500).json({ 
      error: "Failed to upload image", 
      details: error instanceof Error ? error.message : "Unknown error" 
    });
  }
});

// Get sync status endpoint
router.get("/sync-status", checkAdminAuth, (req, res) => {
  try {
    res.json({
      isActive: autoSyncState.isActive,
      status: autoSyncState.lastSyncStatus,
      nextSyncTime: autoSyncState.nextSyncTime?.toISOString() || null
    });
  } catch (error) {
    console.error("Error getting sync status:", error);
    res.status(500).json({ error: "Failed to get sync status" });
  }
});

// Activate sync endpoint
router.post("/activate-sync", checkAdminAuth, async (req, res) => {
  try {
    if (autoSyncState.isActive) {
      return res.json({ 
        success: true, 
        message: "Auto-sync is already active",
        isActive: true 
      });
    }

    autoSyncState.isActive = true;
    autoSyncState.lastSyncStatus = "Auto-sync activated";
    
    // Perform initial sync
    const initialSyncResult = await syncImagesFromImageKit();
    
    // Schedule next sync
    scheduleNextSync();
    
    console.log("Auto-sync system activated");
    
    res.json({
      success: true,
      message: "Auto-sync activated successfully",
      isActive: true,
      initialSync: initialSyncResult
    });
    
  } catch (error) {
    console.error("Error activating sync:", error);
    autoSyncState.isActive = false;
    res.status(500).json({ 
      error: "Failed to activate sync", 
      details: error instanceof Error ? error.message : "Unknown error" 
    });
  }
});

// Reset auto-sync endpoint
router.post("/reset-sync", checkAdminAuth, async (req, res) => {
  try {
    console.log("Resetting auto-sync system...");
    
    // Check if ImageKit is configured
    if (!isImageKitConfigured()) {
      return res.status(503).json({ 
        error: "ImageKit not configured", 
        details: "Cannot reset sync without ImageKit configuration" 
      });
    }
    
    // Stop current timer
    if (autoSyncState.syncTimer) {
      clearTimeout(autoSyncState.syncTimer);
      autoSyncState.syncTimer = null;
    }
    
    // Perform immediate sync
    autoSyncState.lastSyncStatus = "Resetting auto-sync...";
    let syncResult;
    let syncSuccess = false;
    
    try {
      syncResult = await syncImagesFromImageKit();
      syncSuccess = true;
    } catch (syncError) {
      console.error("Sync failed during reset:", syncError);
      autoSyncState.lastSyncStatus = `Reset sync failed: ${syncError instanceof Error ? syncError.message : 'Unknown error'}`;
      syncResult = { success: false, error: syncError instanceof Error ? syncError.message : 'Unknown error' };
    }
    
    // Always restart the sync timer if auto-sync was active, even if sync failed
    if (autoSyncState.isActive) {
      scheduleNextSync();
      console.log("Auto-sync timer restarted after reset");
    }
    
    const message = syncSuccess ? "Auto-sync reset successfully" : "Auto-sync reset with sync errors (timer restarted)";
    console.log(message);
    
    res.json({
      success: true,
      message: message,
      isActive: autoSyncState.isActive,
      syncResult: syncResult,
      syncSuccess: syncSuccess,
      nextSyncTime: autoSyncState.nextSyncTime?.toISOString() || null
    });
    
  } catch (error) {
    console.error("Error resetting sync:", error);
    // Make sure timer is restarted even if there was an error
    if (autoSyncState.isActive && !autoSyncState.syncTimer) {
      scheduleNextSync();
    }
    res.status(500).json({ 
      error: "Failed to reset sync", 
      details: error instanceof Error ? error.message : "Unknown error" 
    });
  }
});

// Stop auto-sync endpoint
router.post("/stop-sync", checkAdminAuth, async (req, res) => {
  try {
    console.log("Stopping auto-sync system...");
    
    autoSyncState.isActive = false;
    
    if (autoSyncState.syncTimer) {
      clearTimeout(autoSyncState.syncTimer);
      autoSyncState.syncTimer = null;
    }
    
    autoSyncState.lastSyncStatus = "Auto-sync stopped";
    autoSyncState.nextSyncTime = null;
    
    console.log("Auto-sync system stopped");
    
    res.json({
      success: true,
      message: "Auto-sync stopped successfully",
      isActive: false
    });
    
  } catch (error) {
    console.error("Error stopping sync:", error);
    res.status(500).json({ 
      error: "Failed to stop sync", 
      details: error instanceof Error ? error.message : "Unknown error" 
    });
  }
});

// Manual sync endpoint - triggers immediate sync
router.post("/manual-sync", checkAdminAuth, async (req, res) => {
  try {
    console.log("Manual sync triggered...");
    
    const result = await syncImagesFromImageKit();
    
    res.json({
      success: true,
      message: "Manual sync completed successfully",
      result: result
    });
    
  } catch (error) {
    console.error("Error during manual sync:", error);
    res.status(500).json({ 
      error: "Failed to complete manual sync", 
      details: error instanceof Error ? error.message : "Unknown error" 
    });
  }
});

// Category management endpoints
router.get("/categories", checkAdminAuth, async (req, res) => {
  try {
    const categories = await storage.getAllCategories();
    res.json(categories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

router.post("/categories", checkAdminAuth, async (req, res) => {
  try {
    const { name, displayName } = req.body;
    if (!name || !displayName) {
      return res.status(400).json({ error: "Name and display name are required" });
    }

    const category = await storage.createCategory({ name, displayName });
    res.json({ success: true, category });
  } catch (error) {
    console.error("Error creating category:", error);
    res.status(500).json({ error: "Failed to create category" });
  }
});

router.delete("/categories/:id", checkAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    await storage.deleteCategory(id);
    res.json({ success: true, message: "Category deleted successfully" });
  } catch (error) {
    console.error("Error deleting category:", error);
    res.status(500).json({ error: "Failed to delete category" });
  }
});

// Fabric type management endpoints
router.get("/fabric-types", checkAdminAuth, async (req, res) => {
  try {
    const fabricTypes = await storage.getAllFabricTypes();
    res.json(fabricTypes);
  } catch (error) {
    console.error("Error fetching fabric types:", error);
    res.status(500).json({ error: "Failed to fetch fabric types" });
  }
});

router.post("/fabric-types", checkAdminAuth, async (req, res) => {
  try {
    const { value, label } = req.body;
    if (!value || !label) {
      return res.status(400).json({ error: "Value and label are required" });
    }

    const fabricType = await storage.createFabricType({ value, label });
    res.json({ success: true, fabricType });
  } catch (error) {
    console.error("Error creating fabric type:", error);
    res.status(500).json({ error: "Failed to create fabric type" });
  }
});

router.put("/fabric-types/:id", checkAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { value, label } = req.body;
    
    const updatedFabricType = await storage.updateFabricType(id, { value, label });
    if (!updatedFabricType) {
      return res.status(404).json({ error: "Fabric type not found" });
    }
    
    res.json({ success: true, fabricType: updatedFabricType });
  } catch (error) {
    console.error("Error updating fabric type:", error);
    res.status(500).json({ error: "Failed to update fabric type" });
  }
});

router.delete("/fabric-types/:id", checkAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    await storage.deleteFabricType(id);
    res.json({ success: true, message: "Fabric type deleted successfully" });
  } catch (error) {
    console.error("Error deleting fabric type:", error);
    res.status(500).json({ error: "Failed to delete fabric type" });
  }
});

// Fabric color management endpoints
router.get("/fabric-colors", checkAdminAuth, async (req, res) => {
  try {
    const fabricColors = await storage.getAllFabricColors();
    res.json(fabricColors);
  } catch (error) {
    console.error("Error fetching fabric colors:", error);
    res.status(500).json({ error: "Failed to fetch fabric colors" });
  }
});

router.post("/fabric-colors", checkAdminAuth, async (req, res) => {
  try {
    const { value, label } = req.body;
    if (!value || !label) {
      return res.status(400).json({ error: "Value and label are required" });
    }

    const fabricColor = await storage.createFabricColor({ value, label });
    res.json({ success: true, fabricColor });
  } catch (error) {
    console.error("Error creating fabric color:", error);
    res.status(500).json({ error: "Failed to create fabric color" });
  }
});

router.put("/fabric-colors/:id", checkAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { value, label } = req.body;
    
    const updatedFabricColor = await storage.updateFabricColor(id, { value, label });
    if (!updatedFabricColor) {
      return res.status(404).json({ error: "Fabric color not found" });
    }
    
    res.json({ success: true, fabricColor: updatedFabricColor });
  } catch (error) {
    console.error("Error updating fabric color:", error);
    res.status(500).json({ error: "Failed to update fabric color" });
  }
});

router.delete("/fabric-colors/:id", checkAdminAuth, async (req, res) => {
  try {
    const { id } = req.params;
    await storage.deleteFabricColor(id);
    res.json({ success: true, message: "Fabric color deleted successfully" });
  } catch (error) {
    console.error("Error deleting fabric color:", error);
    res.status(500).json({ error: "Failed to delete fabric color" });
  }
});

// Get available images for removal dropdown
router.get("/available-images", checkAdminAuth, async (req, res) => {
  try {
    const products = await storage.getAllProducts();
    const images = products.map(product => {
      // Extract filename from URL, removing query parameters first
      const urlWithoutQuery = product.imageUrl.split('?')[0];
      const fileName = urlWithoutQuery.split('/').pop()?.split('.')[0] || product.name;
      
      return {
        name: product.name,
        category: product.category,
        imageUrl: product.imageUrl,
        fileName: fileName
      };
    });
    
    res.json(images);
  } catch (error) {
    console.error("Error fetching available images:", error);
    res.status(500).json({ error: "Failed to fetch available images" });
  }
});

export default router;