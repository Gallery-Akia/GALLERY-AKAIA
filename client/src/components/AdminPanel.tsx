import { useState } from "react";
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
import { Trash2, Upload } from "lucide-react";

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
        headers: { "Content-Type": "application/json" },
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
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="remove">Remove Image</TabsTrigger>
            <TabsTrigger value="add">Add Image</TabsTrigger>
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
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}