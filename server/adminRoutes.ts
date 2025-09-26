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
    
    let allFiles: any[] = [];
    let skip = 0;
    const limit = 100;
    let hasMore = true;
    
    // Fetch all files with pagination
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
    
    let syncedCount = 0;
    let skippedCount = 0;
    
    for (const file of allFiles) {
      const parsedData = await parseFilename(file.name);
      
      if (!parsedData) {
        skippedCount++;
        continue;
      }
      
      // Check if product already exists by imageUrl
      const existingProducts = await storage.getAllProducts();
      const exists = existingProducts.some((p: any) => p.imageUrl === file.url);
      
      if (!exists) {
        // Create new product
        await storage.createProduct({
          name: parsedData.description,
          category: parsedData.category,
          description: parsedData.description,
          price: parsedData.price,
          imageUrl: file.url
        });
        
        syncedCount++;
        console.log(`Created product: ${parsedData.description} (${parsedData.category})`);
      } else {
        skippedCount++;
      }
    }
    
    const statusMessage = `Sync completed: ${syncedCount} new products created, ${skippedCount} skipped`;
    autoSyncState.lastSyncStatus = statusMessage;
    console.log(statusMessage);
    
    return { success: true, syncedCount, skippedCount, message: statusMessage };
    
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

    console.log(`Admin: Removing image ${imageName} from category ${category}`);

    // First, try to find the file in ImageKit
    const searchResponse = await makeImageKitRequest(
      "https://api.imagekit.io/v1/files?searchQuery=name=" + encodeURIComponent(imageName),
      {
        method: "GET",
      }
    );

    if (!searchResponse.ok) {
      throw new Error("Failed to search for image in ImageKit");
    }

    const searchResults = await searchResponse.json();
    
    if (searchResults.length === 0) {
      return res.status(404).json({ error: "Image not found" });
    }

    // Delete each matching file
    for (const file of searchResults) {
      const deleteResponse = await makeImageKitRequest(
        `https://api.imagekit.io/v1/files/${file.fileId}`,
        {
          method: "DELETE",
        }
      );

      if (!deleteResponse.ok) {
        console.error(`Failed to delete file ${file.fileId}`);
      }
    }

    res.json({ 
      success: true, 
      message: `Removed ${searchResults.length} file(s) matching "${imageName}"`,
      deletedCount: searchResults.length 
    });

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
    formData.append("file", new Blob([file.buffer]), file.originalname);
    formData.append("fileName", fileName);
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
    const images = products.map(product => ({
      name: product.name,
      category: product.category,
      imageUrl: product.imageUrl,
      // Extract filename from URL
      fileName: product.imageUrl.split('/').pop()?.split('.')[0] || product.name
    }));
    
    res.json(images);
  } catch (error) {
    console.error("Error fetching available images:", error);
    res.status(500).json({ error: "Failed to fetch available images" });
  }
});

export default router;