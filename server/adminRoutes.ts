import { Router, Request, Response } from "express";
import multer from "multer";

// Extend Request type to include file property
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

const router = Router();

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
router.delete("/remove-image", async (req, res) => {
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
router.post("/add-image", upload.single("file"), async (req: MulterRequest, res: Response) => {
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

export default router;