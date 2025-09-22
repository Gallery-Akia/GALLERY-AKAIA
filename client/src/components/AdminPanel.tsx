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
import { Trash2, Upload, Play, Clock } from "lucide-react";

interface AdminPanelProps {
  open: boolean;
  onClose: () => void;
}

export default function AdminPanel({ open, onClose }: AdminPanelProps) {
  const { toast } = useToast();
  
  // Remove image state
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
  const [nextSyncTime, setNextSyncTime] = useState<string>("");

  const categories = ["bedroom", "hallway", "living-room", "bathroom"];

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
          'Authorization': 'Bearer 9980'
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

  // Fetch sync status on component mount
  useEffect(() => {
    if (open) {
      fetchSyncStatus();
    }
  }, [open]);

  const fetchSyncStatus = async () => {
    try {
      const response = await fetch("/api/admin/sync-status", {
        headers: {
          'Authorization': 'Bearer 9980'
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

  const handleActivateSync = async () => {
    setIsActivating(true);
    try {
      const response = await fetch("/api/admin/activate-sync", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          'Authorization': 'Bearer 9980'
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
          'Authorization': 'Bearer 9980'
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
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="remove">Remove Image</TabsTrigger>
            <TabsTrigger value="add">Add Image</TabsTrigger>
            <TabsTrigger value="sync">Auto-Sync</TabsTrigger>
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
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Image Name (filename without extension)</Label>
                <Input
                  value={removeImageName}
                  onChange={(e) => setRemoveImageName(e.target.value)}
                  placeholder="e.g., bedroom_1899_luxury_bed_abc123"
                  data-testid="input-remove-image-name"
                />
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
                      <SelectItem key={category} value={category}>
                        {category}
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
                <div className="text-center py-4">
                  <p className="text-green-600 font-medium">
                    Auto-sync is running! The system will automatically sync images every 1-5 minutes.
                  </p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}