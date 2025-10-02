import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2, Upload, Play, Clock, Plus, Pencil, Settings, RefreshCw } from "lucide-react";

interface AdminPanelProps {
  open: boolean;
  onClose: () => void;
}

interface Category {
  id: string;
  name: string;
  displayName: string;
}

interface FabricType {
  id: string;
  value: string;
  label: string;
}

interface FabricColor {
  id: string;
  value: string;
  label: string;
}

interface AvailableImage {
  name: string;
  category: string;
  imageUrl: string;
  fileName: string;
}

export default function AdminPanel({ open, onClose }: AdminPanelProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Categories state
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDisplayName, setNewCategoryDisplayName] = useState("");
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  
  // Fabric types state
  const [fabricTypes, setFabricTypes] = useState<FabricType[]>([]);
  const [newFabricValue, setNewFabricValue] = useState("");
  const [newFabricLabel, setNewFabricLabel] = useState("");
  const [editingFabric, setEditingFabric] = useState<string | null>(null);
  const [isCreatingFabric, setIsCreatingFabric] = useState(false);
  
  // Fabric colors state
  const [fabricColors, setFabricColors] = useState<FabricColor[]>([]);
  const [newColorValue, setNewColorValue] = useState("");
  const [newColorLabel, setNewColorLabel] = useState("");
  const [editingColor, setEditingColor] = useState<string | null>(null);
  const [isCreatingColor, setIsCreatingColor] = useState(false);

  // Available images state
  const [availableImages, setAvailableImages] = useState<AvailableImage[]>([]);
  
  // Remove image state (now uses dropdown)
  const [removeCategory, setRemoveCategory] = useState("");
  const [removeImageName, setRemoveImageName] = useState("");
  const [isRemoving, setIsRemoving] = useState(false);

  // Add image state
  const [addCategory, setAddCategory] = useState("");
  const [addPrice, setAddPrice] = useState("");
  const [addDescription, setAddDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Auto-sync state
  const [isSyncActive, setIsSyncActive] = useState(false);
  const [syncStatus, setSyncStatus] = useState("");
  const [isActivating, setIsActivating] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [nextSyncTime, setNextSyncTime] = useState<string>("");

  const handleRemoveImage = async () => {
    if (!removeCategory || !removeImageName) {
      toast({
        title: "Error",
        description: "Please provide both category and image name",
        variant: "destructive",
      });
      return;
    }

    setIsRemoving(true);
    try {
      const response = await fetch("/api/admin/remove-image", {
        method: "DELETE",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${import.meta.env.VITE_ADMIN_TOKEN || '9980'}`
        },
        body: JSON.stringify({
          category: removeCategory,
          imageName: removeImageName,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to remove image");
      }

      toast({
        title: "Success",
        description: "Image removed successfully",
      });

      // Refresh the available images list after successful deletion
      await fetchAvailableImages();
      
      // Invalidate product cache to ensure deleted images disappear from the website
      queryClient.invalidateQueries({ queryKey: ['/api/products'], exact: false });
      
      setRemoveCategory("");
      setRemoveImageName("");
    } catch (error) {
      console.error("Error removing image:", error);
      toast({
        title: "Error",
        description: "Failed to remove image",
        variant: "destructive",
      });
    } finally {
      setIsRemoving(false);
    }
  };

  const generateRandomNumbers = () => {
    return Math.random().toString(36).substring(2, 10);
  };

  // Fetch all data on component mount
  useEffect(() => {
    if (open) {
      fetchSyncStatus();
      fetchCategories();
      fetchFabricTypes();
      fetchFabricColors();
      fetchAvailableImages();
    }
  }, [open]);

  // Data fetching functions
  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/admin/categories", {
        headers: { 'Authorization': 'Bearer 9980' }
      });
      if (response.ok) {
        const data = await response.json();
        setCategories(data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchFabricTypes = async () => {
    try {
      const response = await fetch("/api/admin/fabric-types", {
        headers: { 'Authorization': 'Bearer 9980' }
      });
      if (response.ok) {
        const data = await response.json();
        setFabricTypes(data);
      }
    } catch (error) {
      console.error("Error fetching fabric types:", error);
    }
  };

  const fetchFabricColors = async () => {
    try {
      const response = await fetch("/api/admin/fabric-colors", {
        headers: { 'Authorization': 'Bearer 9980' }
      });
      if (response.ok) {
        const data = await response.json();
        setFabricColors(data);
      }
    } catch (error) {
      console.error("Error fetching fabric colors:", error);
    }
  };

  const fetchAvailableImages = async () => {
    try {
      const response = await fetch("/api/admin/available-images", {
        headers: { 'Authorization': 'Bearer 9980' }
      });
      if (response.ok) {
        const data = await response.json();
        setAvailableImages(data);
      }
    } catch (error) {
      console.error("Error fetching available images:", error);
    }
  };

  const fetchSyncStatus = async () => {
    try {
      const response = await fetch("/api/admin/sync-status", {
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_ADMIN_TOKEN || '9980'}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setIsSyncActive(data.isActive);
        setSyncStatus(data.status || "");
        setNextSyncTime(data.nextSyncTime || "");
      }
    } catch (error) {
      console.error("Error fetching sync status:", error);
    }
  };

  // Category management functions
  const handleCreateCategory = async () => {
    if (!newCategoryName || !newCategoryDisplayName) {
      toast({
        title: "Error",
        description: "Please provide both category name and display name",
        variant: "destructive",
      });
      return;
    }

    setIsCreatingCategory(true);
    try {
      const response = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${import.meta.env.VITE_ADMIN_TOKEN || '9980'}`
        },
        body: JSON.stringify({
          name: newCategoryName,
          displayName: newCategoryDisplayName,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create category");
      }

      const result = await response.json();
      
      toast({
        title: "Success",
        description: `Category "${result.category.displayName}" created successfully`,
      });

      // Refresh categories and auto-select new category in add image form
      await fetchCategories();
      setAddCategory(result.category.name);
      setNewCategoryName("");
      setNewCategoryDisplayName("");
      
      // Invalidate categories cache to ensure new category appears on the website
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      
    } catch (error) {
      console.error("Error creating category:", error);
      toast({
        title: "Error",
        description: "Failed to create category",
        variant: "destructive",
      });
    } finally {
      setIsCreatingCategory(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_ADMIN_TOKEN || '9980'}`
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete category");
      }

      toast({
        title: "Success",
        description: "Category deleted successfully",
      });

      fetchCategories();
      
      // Invalidate categories cache to ensure deleted category disappears from the website
      queryClient.invalidateQueries({ queryKey: ['/api/categories'] });
      // Also invalidate products cache since products in deleted category should disappear
      queryClient.invalidateQueries({ queryKey: ['/api/products'], exact: false });
    } catch (error) {
      console.error("Error deleting category:", error);
      toast({
        title: "Error",
        description: "Failed to delete category",
        variant: "destructive",
      });
    }
  };

  // Fabric management functions
  const handleCreateFabricType = async () => {
    if (!newFabricValue || !newFabricLabel) {
      toast({
        title: "Error",
        description: "Please provide both value and label for fabric type",
        variant: "destructive",
      });
      return;
    }

    setIsCreatingFabric(true);
    try {
      const response = await fetch("/api/admin/fabric-types", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${import.meta.env.VITE_ADMIN_TOKEN || '9980'}`
        },
        body: JSON.stringify({
          value: newFabricValue,
          label: newFabricLabel,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create fabric type");
      }

      toast({
        title: "Success",
        description: "Fabric type created successfully",
      });

      fetchFabricTypes();
      setNewFabricValue("");
      setNewFabricLabel("");
      
      // Invalidate fabric types cache to ensure new fabric type appears on the website
      queryClient.invalidateQueries({ queryKey: ['/api/fabric-types'] });
      
    } catch (error) {
      console.error("Error creating fabric type:", error);
      toast({
        title: "Error",
        description: "Failed to create fabric type",
        variant: "destructive",
      });
    } finally {
      setIsCreatingFabric(false);
    }
  };

  const handleUpdateFabricType = async (id: string, value: string, label: string) => {
    try {
      const response = await fetch(`/api/admin/fabric-types/${id}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${import.meta.env.VITE_ADMIN_TOKEN || '9980'}`
        },
        body: JSON.stringify({ value, label }),
      });

      if (!response.ok) {
        throw new Error("Failed to update fabric type");
      }

      toast({
        title: "Success",
        description: "Fabric type updated successfully",
      });

      fetchFabricTypes();
      setEditingFabric(null);
      
      // Invalidate fabric types cache to ensure updated fabric type appears on the website
      queryClient.invalidateQueries({ queryKey: ['/api/fabric-types'] });
      
    } catch (error) {
      console.error("Error updating fabric type:", error);
      toast({
        title: "Error",
        description: "Failed to update fabric type",
        variant: "destructive",
      });
    }
  };

  const handleDeleteFabricType = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/fabric-types/${id}`, {
        method: "DELETE",
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_ADMIN_TOKEN || '9980'}`
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete fabric type");
      }

      toast({
        title: "Success",
        description: "Fabric type deleted successfully",
      });

      fetchFabricTypes();
      
      // Invalidate fabric types cache to ensure deleted fabric type disappears from the website
      queryClient.invalidateQueries({ queryKey: ['/api/fabric-types'] });
    } catch (error) {
      console.error("Error deleting fabric type:", error);
      toast({
        title: "Error",
        description: "Failed to delete fabric type",
        variant: "destructive",
      });
    }
  };

  // Color management functions (similar to fabric types)
  const handleCreateFabricColor = async () => {
    if (!newColorValue || !newColorLabel) {
      toast({
        title: "Error",
        description: "Please provide both value and label for fabric color",
        variant: "destructive",
      });
      return;
    }

    setIsCreatingColor(true);
    try {
      const response = await fetch("/api/admin/fabric-colors", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${import.meta.env.VITE_ADMIN_TOKEN || '9980'}`
        },
        body: JSON.stringify({
          value: newColorValue,
          label: newColorLabel,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create fabric color");
      }

      toast({
        title: "Success",
        description: "Fabric color created successfully",
      });

      fetchFabricColors();
      setNewColorValue("");
      setNewColorLabel("");
      
      // Invalidate fabric colors cache to ensure new fabric color appears on the website
      queryClient.invalidateQueries({ queryKey: ['/api/fabric-colors'] });
      
    } catch (error) {
      console.error("Error creating fabric color:", error);
      toast({
        title: "Error",
        description: "Failed to create fabric color",
        variant: "destructive",
      });
    } finally {
      setIsCreatingColor(false);
    }
  };

  const handleUpdateFabricColor = async (id: string, value: string, label: string) => {
    try {
      const response = await fetch(`/api/admin/fabric-colors/${id}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${import.meta.env.VITE_ADMIN_TOKEN || '9980'}`
        },
        body: JSON.stringify({ value, label }),
      });

      if (!response.ok) {
        throw new Error("Failed to update fabric color");
      }

      toast({
        title: "Success",
        description: "Fabric color updated successfully",
      });

      fetchFabricColors();
      setEditingColor(null);
      
      // Invalidate fabric colors cache to ensure updated fabric color appears on the website
      queryClient.invalidateQueries({ queryKey: ['/api/fabric-colors'] });
      
    } catch (error) {
      console.error("Error updating fabric color:", error);
      toast({
        title: "Error",
        description: "Failed to update fabric color",
        variant: "destructive",
      });
    }
  };

  const handleDeleteFabricColor = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/fabric-colors/${id}`, {
        method: "DELETE",
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_ADMIN_TOKEN || '9980'}`
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete fabric color");
      }

      toast({
        title: "Success",
        description: "Fabric color deleted successfully",
      });

      fetchFabricColors();
      
      // Invalidate fabric colors cache to ensure deleted fabric color disappears from the website
      queryClient.invalidateQueries({ queryKey: ['/api/fabric-colors'] });
    } catch (error) {
      console.error("Error deleting fabric color:", error);
      toast({
        title: "Error",
        description: "Failed to delete fabric color",
        variant: "destructive",
      });
    }
  };

  const handleActivateSync = async () => {
    setIsActivating(true);
    try {
      const response = await fetch("/api/admin/activate-sync", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${import.meta.env.VITE_ADMIN_TOKEN || '9980'}`
        },
      });

      if (!response.ok) {
        throw new Error("Failed to activate sync");
      }

      const result = await response.json();
      
      toast({
        title: "Success",
        description: "Auto-sync system activated! The system will now sync images every 1-5 minutes.",
      });

      setIsSyncActive(true);
      setSyncStatus(result.message || "Sync activated");
      await fetchSyncStatus();
      
    } catch (error) {
      console.error("Error activating sync:", error);
      toast({
        title: "Error",
        description: "Failed to activate sync system",
        variant: "destructive",
      });
    } finally {
      setIsActivating(false);
    }
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch("/api/admin/manual-sync", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${import.meta.env.VITE_ADMIN_TOKEN || '9980'}`
        },
      });

      if (!response.ok) {
        throw new Error("Failed to sync");
      }

      const result = await response.json();
      
      toast({
        title: "Success",
        description: result.message || "Sync completed successfully",
      });

      await fetchSyncStatus();
      await fetchAvailableImages();
      
      queryClient.invalidateQueries({ queryKey: ['/api/products'], exact: false });
      
    } catch (error) {
      console.error("Error syncing:", error);
      toast({
        title: "Error",
        description: "Failed to sync images",
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAddImage = async () => {
    if (!selectedFile || !addCategory || !addDescription) {
      toast({
        title: "Error",
        description: "Please provide file, category, and description",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      
      // Generate filename: {category}_{price}_{description}_{randomNumbers}
      const price = addPrice || "0";
      const randomNumbers = generateRandomNumbers();
      const fileName = `${addCategory}_${price}_${addDescription.replace(/[^a-zA-Z0-9]/g, '_')}_${randomNumbers}`;
      
      formData.append("file", selectedFile);
      formData.append("fileName", fileName);
      formData.append("category", addCategory);
      formData.append("price", price);
      formData.append("description", addDescription);

      const response = await fetch("/api/admin/add-image", {
        method: "POST",
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_ADMIN_TOKEN || '9980'}`
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload image");
      }

      const result = await response.json();

      toast({
        title: "Success",
        description: `Image uploaded successfully: ${result.fileName}`,
      });

      // Reset form
      setSelectedFile(null);
      setAddCategory("");
      setAddPrice("");
      setAddDescription("");
      
      // Reset file input
      const fileInput = document.getElementById("file-upload") as HTMLInputElement;
      if (fileInput) fileInput.value = "";
      
      // Trigger sync to make the new image appear immediately
      await handleManualSync();
      
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({
        title: "Error",
        description: "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Admin Panel</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="remove" className="space-y-4">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="remove">Remove</TabsTrigger>
            <TabsTrigger value="add">Add Image</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="fabrics">Fabrics</TabsTrigger>
            <TabsTrigger value="colors">Colors</TabsTrigger>
            <TabsTrigger value="sync">Sync</TabsTrigger>
          </TabsList>

          {/* Remove Image Tab */}
          <TabsContent value="remove" className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label>Category</Label>
                <Select value={removeCategory} onValueChange={setRemoveCategory}>
                  <SelectTrigger data-testid="select-remove-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.name}>
                        {category.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Select Image to Remove</Label>
                <Select value={removeImageName} onValueChange={setRemoveImageName}>
                  <SelectTrigger data-testid="select-remove-image">
                    <SelectValue placeholder="Select an image to remove" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableImages
                      .filter(image => !removeCategory || image.category === removeCategory)
                      .map((image) => (
                        <SelectItem key={image.fileName} value={image.fileName || image.name}>
                          {image.name} ({image.category})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {availableImages.length === 0 && (
                  <p className="text-sm text-muted-foreground mt-1">
                    No images available. Upload some images first.
                  </p>
                )}
              </div>

              <Button
                onClick={handleRemoveImage}
                disabled={isRemoving || !removeCategory || !removeImageName}
                variant="destructive"
                className="w-full"
                data-testid="button-remove-image"
              >
                {isRemoving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Removing...
                  </>
                ) : (
                  <>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Remove Image
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          {/* Add Image Tab */}
          <TabsContent value="add" className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label>Category</Label>
                <Select value={addCategory} onValueChange={setAddCategory}>
                  <SelectTrigger data-testid="select-add-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.name}>
                        {category.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Price (optional, will be 0 if empty)</Label>
                <Input
                  type="number"
                  value={addPrice}
                  onChange={(e) => setAddPrice(e.target.value)}
                  placeholder="e.g., 1899"
                  data-testid="input-add-price"
                />
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={addDescription}
                  onChange={(e) => setAddDescription(e.target.value)}
                  placeholder="e.g., luxury bed frame"
                  data-testid="textarea-add-description"
                />
              </div>

              <div>
                <Label>Image File</Label>
                <Input
                  id="file-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  data-testid="input-add-file"
                />
                {selectedFile && (
                  <p className="text-sm text-muted-foreground mt-1">
                    Selected: {selectedFile.name}
                  </p>
                )}
              </div>

              <Button
                onClick={handleAddImage}
                disabled={isUploading || !selectedFile || !addCategory || !addDescription}
                className="w-full"
                data-testid="button-add-image"
              >
                {isUploading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Add Image
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          {/* Auto-Sync Tab */}
          <TabsContent value="sync" className="space-y-4">
            <div className="space-y-4">
              <div>
                <Label>Auto-Sync System</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically syncs all images from ImageKit and creates products based on filename format: category_price_description_randomNumbers
                </p>
              </div>

              <div className="p-4 border rounded-md space-y-2">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${isSyncActive ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="font-medium">
                    Status: {isSyncActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                
                {syncStatus && (
                  <p className="text-sm text-muted-foreground">{syncStatus}</p>
                )}
                
                {nextSyncTime && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>Next sync: {nextSyncTime}</span>
                  </div>
                )}
              </div>

              {!isSyncActive && (
                <Button
                  onClick={handleActivateSync}
                  disabled={isActivating}
                  className="w-full"
                  data-testid="button-activate-sync"
                >
                  {isActivating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Activating...
                    </>
                  ) : (
                    <>
                      <Play className="mr-2 h-4 w-4" />
                      Activate Auto-Sync
                    </>
                  )}
                </Button>
              )}

              {isSyncActive && (
                <>
                  <div className="text-center py-4">
                    <p className="text-green-600 font-medium">
                      Auto-sync is running! The system will automatically sync images every 1-5 minutes.
                    </p>
                  </div>
                  
                  <Button
                    onClick={handleManualSync}
                    disabled={isSyncing}
                    variant="outline"
                    className="w-full"
                    data-testid="button-manual-sync"
                  >
                    {isSyncing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2" />
                        Syncing...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Sync Now (Remove Deleted Images)
                      </>
                    )}
                  </Button>
                </>
              )}
            </div>
          </TabsContent>

          {/* Categories Management Tab */}
          <TabsContent value="categories" className="space-y-4">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Category Management</h3>
              
              {/* Add New Category */}
              <div className="border rounded-lg p-4 space-y-4">
                <h4 className="font-medium">Add New Category</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Category Name (URL-friendly)</Label>
                    <Input
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="e.g., living-room"
                      data-testid="input-new-category-name"
                    />
                  </div>
                  <div>
                    <Label>Display Name</Label>
                    <Input
                      value={newCategoryDisplayName}
                      onChange={(e) => setNewCategoryDisplayName(e.target.value)}
                      placeholder="e.g., Living Room"
                      data-testid="input-new-category-display-name"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleCreateCategory}
                  disabled={isCreatingCategory || !newCategoryName || !newCategoryDisplayName}
                  data-testid="button-create-category"
                >
                  {isCreatingCategory ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Category
                    </>
                  )}
                </Button>
              </div>

              {/* Existing Categories */}
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-3">Existing Categories</h4>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <div key={category.id} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <span className="font-medium">{category.displayName}</span>
                        <span className="text-sm text-muted-foreground ml-2">({category.name})</span>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteCategory(category.id)}
                        data-testid={`button-delete-category-${category.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  {categories.length === 0 && (
                    <p className="text-sm text-muted-foreground">No categories found.</p>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Fabric Types Management Tab */}
          <TabsContent value="fabrics" className="space-y-4">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Fabric Types Management</h3>
              
              {/* Add New Fabric Type */}
              <div className="border rounded-lg p-4 space-y-4">
                <h4 className="font-medium">Add New Fabric Type</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Value (English)</Label>
                    <Input
                      value={newFabricValue}
                      onChange={(e) => setNewFabricValue(e.target.value)}
                      placeholder="e.g., cotton"
                      data-testid="input-new-fabric-value"
                    />
                  </div>
                  <div>
                    <Label>Label (Arabic)</Label>
                    <Input
                      value={newFabricLabel}
                      onChange={(e) => setNewFabricLabel(e.target.value)}
                      placeholder="e.g., القطن"
                      data-testid="input-new-fabric-label"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleCreateFabricType}
                  disabled={isCreatingFabric || !newFabricValue || !newFabricLabel}
                  data-testid="button-create-fabric"
                >
                  {isCreatingFabric ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Fabric Type
                    </>
                  )}
                </Button>
              </div>

              {/* Existing Fabric Types */}
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-3">Existing Fabric Types</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {fabricTypes.map((fabric) => (
                    <div key={fabric.id} className="flex items-center justify-between p-2 border rounded">
                      {editingFabric === fabric.id ? (
                        <div className="flex gap-2 flex-1">
                          <Input
                            defaultValue={fabric.value}
                            placeholder="Value"
                            className="flex-1"
                            onBlur={(e) => {
                              const label = document.querySelector(`input[data-fabric-label="${fabric.id}"]`) as HTMLInputElement;
                              handleUpdateFabricType(fabric.id, e.target.value, label?.value || fabric.label);
                            }}
                          />
                          <Input
                            defaultValue={fabric.label}
                            placeholder="Label"
                            className="flex-1"
                            data-fabric-label={fabric.id}
                          />
                        </div>
                      ) : (
                        <div>
                          <span className="font-medium">{fabric.label}</span>
                          <span className="text-sm text-muted-foreground ml-2">({fabric.value})</span>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingFabric(editingFabric === fabric.id ? null : fabric.id)}
                          data-testid={`button-edit-fabric-${fabric.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteFabricType(fabric.id)}
                          data-testid={`button-delete-fabric-${fabric.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {fabricTypes.length === 0 && (
                    <p className="text-sm text-muted-foreground">No fabric types found.</p>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Fabric Colors Management Tab */}
          <TabsContent value="colors" className="space-y-4">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Fabric Colors Management</h3>
              
              {/* Add New Fabric Color */}
              <div className="border rounded-lg p-4 space-y-4">
                <h4 className="font-medium">Add New Fabric Color</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Value (English)</Label>
                    <Input
                      value={newColorValue}
                      onChange={(e) => setNewColorValue(e.target.value)}
                      placeholder="e.g., white"
                      data-testid="input-new-color-value"
                    />
                  </div>
                  <div>
                    <Label>Label (Arabic)</Label>
                    <Input
                      value={newColorLabel}
                      onChange={(e) => setNewColorLabel(e.target.value)}
                      placeholder="e.g., أبيض"
                      data-testid="input-new-color-label"
                    />
                  </div>
                </div>
                <Button
                  onClick={handleCreateFabricColor}
                  disabled={isCreatingColor || !newColorValue || !newColorLabel}
                  data-testid="button-create-color"
                >
                  {isCreatingColor ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Fabric Color
                    </>
                  )}
                </Button>
              </div>

              {/* Existing Fabric Colors */}
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-3">Existing Fabric Colors</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {fabricColors.map((color) => (
                    <div key={color.id} className="flex items-center justify-between p-2 border rounded">
                      {editingColor === color.id ? (
                        <div className="flex gap-2 flex-1">
                          <Input
                            defaultValue={color.value}
                            placeholder="Value"
                            className="flex-1"
                            onBlur={(e) => {
                              const label = document.querySelector(`input[data-color-label="${color.id}"]`) as HTMLInputElement;
                              handleUpdateFabricColor(color.id, e.target.value, label?.value || color.label);
                            }}
                          />
                          <Input
                            defaultValue={color.label}
                            placeholder="Label"
                            className="flex-1"
                            data-color-label={color.id}
                          />
                        </div>
                      ) : (
                        <div>
                          <span className="font-medium">{color.label}</span>
                          <span className="text-sm text-muted-foreground ml-2">({color.value})</span>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingColor(editingColor === color.id ? null : color.id)}
                          data-testid={`button-edit-color-${color.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteFabricColor(color.id)}
                          data-testid={`button-delete-color-${color.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {fabricColors.length === 0 && (
                    <p className="text-sm text-muted-foreground">No fabric colors found.</p>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}