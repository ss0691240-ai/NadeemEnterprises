// pages/admin/AdminBanners.tsx - Fixed version
import { useEffect, useState, useRef } from "react";
import { Plus, Pencil, Trash2, GripVertical, Upload, X, Image as ImageIcon, Link } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"; // Make sure this is imported
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { getAllBanners, addBanner, updateBanner, deleteBanner, Banner } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";

/// Cloudinary configuration
const CLOUDINARY_CLOUD_NAME = "dnhz5reqf"; // Your Cloudinary cloud name
const CLOUDINARY_UPLOAD_PRESET = "ml_default"; // Your upload preset


const AdminBanners = () => {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMode, setUploadMode] = useState<"url" | "upload">("url");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [form, setForm] = useState({
    title: "",
    description: "",
    imageUrl: "",
    link: "",
    order: 0,
    active: true,
  });

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const data = await getAllBanners();
      setBanners(data.sort((a, b) => a.order - b.order));
    } catch (error) {
      console.error("Error fetching banners:", error);
      toast({ title: "Error fetching banners", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // Cloudinary Upload Function
  const uploadToCloudinary = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
      formData.append('cloud_name', CLOUDINARY_CLOUD_NAME);
      
      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percent = Math.round((e.loaded / e.total) * 100);
          setUploadProgress(percent);
        }
      });
      
      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          resolve(response.secure_url);
        } else {
          reject(new Error('Upload failed'));
        }
      });
      
      xhr.addEventListener('error', () => {
        reject(new Error('Upload failed'));
      });
      
      xhr.open('POST', `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`);
      xhr.send(formData);
    });
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    setUploadProgress(0);
    
    try {
      const imageUrl = await uploadToCloudinary(file);
      setForm({ ...form, imageUrl });
      toast({ 
        title: "✅ Success", 
        description: "Image uploaded successfully!" 
      });
    } catch (error) {
      console.error("Upload error:", error);
      
      // Fallback: Convert to Base64 for small images
      if (file.size < 2 * 1024 * 1024) { // 2MB limit for Base64
        const reader = new FileReader();
        reader.onloadend = () => {
          setForm({ ...form, imageUrl: reader.result as string });
          toast({ 
            title: "Image converted to Base64",
            description: "Note: For large images, use Cloudinary upload"
          });
        };
        reader.readAsDataURL(file);
      } else {
        toast({
          title: "❌ Upload failed",
          description: "Please try uploading again or use URL input",
          variant: "destructive"
        });
      }
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload JPG, PNG, WebP, GIF or SVG images",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (max 10MB for Cloudinary)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Maximum file size is 10MB",
        variant: "destructive"
      });
      return;
    }

    handleFileUpload(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate image URL
    if (!form.imageUrl) {
      toast({
        title: "Image required",
        description: "Please upload an image or enter image URL",
        variant: "destructive"
      });
      return;
    }
    
    try {
      if (editingBanner) {
        await updateBanner(editingBanner.id, form);
        toast({ 
          title: "✅ Success", 
          description: "Banner updated successfully" 
        });
      } else {
        await addBanner(form as any);
        toast({ 
          title: "✅ Success", 
          description: "Banner added successfully" 
        });
      }
      
      setDialogOpen(false);
      resetForm();
      fetchBanners();
    } catch (error) {
      toast({ 
        title: "❌ Error", 
        description: "Failed to save banner", 
        variant: "destructive" 
      });
    }
  };

  const handleEdit = (banner: Banner) => {
    setEditingBanner(banner);
    setForm({
      title: banner.title,
      description: banner.description,
      imageUrl: banner.imageUrl,
      link: banner.link,
      order: banner.order,
      active: banner.active,
    });
    
    // Check if image is Base64 or URL
    const isBase64 = banner.imageUrl.startsWith('data:image');
    setUploadMode(isBase64 ? "upload" : "url");
    
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this banner?")) return;
    
    try {
      await deleteBanner(id);
      toast({ title: "✅ Banner deleted successfully" });
      fetchBanners();
    } catch (error) {
      toast({ 
        title: "❌ Error", 
        description: "Failed to delete banner", 
        variant: "destructive" 
      });
    }
  };

  const handleToggleActive = async (banner: Banner) => {
    try {
      await updateBanner(banner.id, { active: !banner.active });
      toast({ 
        title: banner.active ? "✅ Banner deactivated" : "✅ Banner activated" 
      });
      fetchBanners();
    } catch (error) {
      toast({ 
        title: "❌ Error", 
        description: "Failed to update banner", 
        variant: "destructive" 
      });
    }
  };

  const resetForm = () => {
    setEditingBanner(null);
    setUploadMode("url");
    setForm({
      title: "",
      description: "",
      imageUrl: "",
      link: "",
      order: banners.length,
      active: true,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = () => {
    setForm({ ...form, imageUrl: "" });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  return (
    <AdminLayout title="Banners">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Homepage Banners</h1>
          <p className="text-gray-600">Manage hero banners for your homepage</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="h-4 w-4 mr-2" />
              Add Banner
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingBanner ? "Edit Banner" : "Add New Banner"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g., Summer Sale 2024"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="order">Display Order</Label>
                  <Input
                    id="order"
                    type="number"
                    min="0"
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Banner description text..."
                  rows={2}
                />
              </div>

              <div>
                <Label htmlFor="link">Link URL</Label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <Input
                      id="link"
                      value={form.link}
                      onChange={(e) => setForm({ ...form, link: e.target.value })}
                      placeholder="/shop or https://..."
                    />
                  </div>
                  {form.link && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => window.open(form.link, '_blank')}
                    >
                      <Link className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Image Upload/URL Section - FIXED */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Banner Image *</Label>
                  <div className="flex space-x-2">
                    <Button
                      type="button"
                      variant={uploadMode === "url" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setUploadMode("url")}
                    >
                      Image URL
                    </Button>
                    <Button
                      type="button"
                      variant={uploadMode === "upload" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setUploadMode("upload")}
                    >
                      Upload Image
                    </Button>
                  </div>
                </div>

                {uploadMode === "url" ? (
                  <div className="space-y-2">
                    <Input
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                      placeholder="https://example.com/banner.jpg"
                      required={uploadMode === "url"}
                    />
                    <p className="text-xs text-gray-500">
                      Enter full image URL (JPG, PNG, WebP, GIF, SVG supported)
                    </p>
                  </div>
                ) : (
                  <div 
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors
                      ${uploading ? 'border-primary bg-primary/5' : 'border-gray-300 hover:border-primary/50'}`}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600 mb-3">
                      Drag & drop image here or click to browse
                    </p>
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-upload"
                    />
                    <div className="flex flex-col gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="w-full"
                      >
                        {uploading ? "Uploading..." : "Browse Images"}
                      </Button>
                      <p className="text-xs text-gray-500">
                        Supports: JPG, PNG, WebP, GIF, SVG (Max 10MB)
                      </p>
                    </div>
                    
                    {uploading && (
                      <div className="mt-4">
                        <Progress value={uploadProgress} className="h-2" />
                        <p className="text-xs text-gray-600 mt-2">
                          Uploading... {uploadProgress}%
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Image Preview */}
                {form.imageUrl && (
                  <div className="mt-3">
                    <Label className="mb-2 block">Preview</Label>
                    <div className="relative w-full h-48 rounded-lg overflow-hidden border group">
                      <img
                        src={form.imageUrl}
                        alt="Banner preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "https://via.placeholder.com/600x200?text=Invalid+Image";
                        }}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all" />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={handleRemoveImage}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      {form.imageUrl.startsWith('data:image') 
                        ? 'Image (Base64 format)' 
                        : `Source: ${form.imageUrl.substring(0, 50)}...`}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  checked={form.active}
                  onCheckedChange={(checked) => setForm({ ...form, active: checked })}
                />
                <Label>Active - Show this banner on homepage</Label>
              </div>

              <div className="flex gap-2 pt-4">
                <Button 
                  type="submit" 
                  className="flex-1 bg-primary hover:bg-primary/90"
                  disabled={uploading || !form.imageUrl}
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Uploading...
                    </>
                  ) : (
                    editingBanner ? "Update Banner" : "Add Banner"
                  )}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Banners List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading banners...</p>
        </div>
      ) : banners.length === 0 ? (
        <Card className="border-2 border-dashed">
          <CardContent className="p-12 text-center">
            <ImageIcon className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Banners Yet</h3>
            <p className="text-gray-600 mb-4">Add banners to display on your homepage hero section</p>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Banner
              </Button>
            </DialogTrigger>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {banners.map((banner) => (
              <Card 
                key={banner.id} 
                className={`border hover:shadow-md transition-shadow ${!banner.active && "opacity-70"}`}
              >
                <CardContent className="p-0">
                  <div className="relative">
                    {/* Banner Image */}
                    <div className="h-48 w-full overflow-hidden rounded-t-lg">
                      <img
                        src={banner.imageUrl}
                        alt={banner.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "https://via.placeholder.com/600x200?text=No+Image";
                        }}
                      />
                      {!banner.active && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <span className="px-3 py-1 bg-white/90 text-gray-800 text-sm font-medium rounded-full">
                            Inactive
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {/* Banner Info */}
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-lg">{banner.title}</h3>
                            <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-800">
                              Order: {banner.order}
                            </span>
                          </div>
                          {banner.description && (
                            <p className="text-gray-600 text-sm mb-2">{banner.description}</p>
                          )}
                          {banner.link && (
                            <p className="text-primary text-sm truncate">
                              <Link className="h-3 w-3 inline mr-1" />
                              {banner.link}
                            </p>
                          )}
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleActive(banner)}
                            className="text-xs h-8 px-2"
                          >
                            {banner.active ? "Deactivate" : "Activate"}
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(banner)}
                            className="h-8 w-8"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(banner.id)}
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {/* Drag Handle */}
                      <div className="flex items-center justify-between pt-2 border-t">
                        <span className="text-xs text-gray-500">
                          Drag to reorder →
                        </span>
                        <GripVertical className="h-4 w-4 text-gray-400 cursor-grab" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Stats */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary">{banners.length}</p>
                <p className="text-sm text-gray-600">Total Banners</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">
                  {banners.filter(b => b.active).length}
                </p>
                <p className="text-sm text-gray-600">Active Banners</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-600">
                  {banners.filter(b => !b.active).length}
                </p>
                <p className="text-sm text-gray-600">Inactive Banners</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminBanners;