// Fixed AdminBlog.tsx
import { useEffect, useState, useRef } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, Upload, X, Image as ImageIcon } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { getAllBlogs, addBlog, updateBlog, deleteBlog, Blog } from "@/lib/firestore";
import { Timestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";

// Cloudinary configuration
const CLOUDINARY_CLOUD_NAME = "dnhz5reqf";
const CLOUDINARY_UPLOAD_PRESET = "onyx_shop";

const AdminBlog = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadMode, setUploadMode] = useState<"url" | "upload">("url");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { userData } = useAuth();

  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    imageUrl: "",
    tags: "",
    published: false,
    author: "",
  });

  useEffect(() => {
    fetchBlogs();
    if (userData?.name) {
      setForm(prev => ({ ...prev, author: userData.name }));
    }
  }, [userData]);

  const fetchBlogs = async () => {
    try {
      const data = await getAllBlogs();
      setBlogs(data);
    } catch (error) {
      console.error("Error fetching blogs:", error);
      toast({ title: "Error fetching blogs", variant: "destructive" });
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
      if (file.size < 2 * 1024 * 1024) {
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

    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Invalid file type",
        description: "Please upload JPG, PNG, WebP or GIF images",
        variant: "destructive"
      });
      return;
    }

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
    
    if (!form.title || !form.content || !form.imageUrl) {
      toast({
        title: "Missing required fields",
        description: "Please fill in title, content, and image",
        variant: "destructive"
      });
      return;
    }
    
    const blogData = {
      title: form.title,
      excerpt: form.excerpt,
      content: form.content,
      imageUrl: form.imageUrl,
      tags: form.tags.split(",").map(t => t.trim()).filter(t => t !== ""),
      published: form.published,
      author: form.author || userData?.name || "Admin",
      createdAt: editingBlog?.createdAt || Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    try {
      if (editingBlog) {
        await updateBlog(editingBlog.id, blogData);
        toast({ 
          title: "✅ Success", 
          description: "Blog post updated successfully" 
        });
      } else {
        await addBlog(blogData as any);
        toast({ 
          title: "✅ Success", 
          description: "Blog post created successfully" 
        });
      }
      
      setDialogOpen(false);
      resetForm();
      fetchBlogs();
    } catch (error) {
      toast({ 
        title: "❌ Error", 
        description: "Failed to save blog post", 
        variant: "destructive" 
      });
    }
  };

  const handleEdit = (blog: Blog) => {
    setEditingBlog(blog);
    setForm({
      title: blog.title,
      excerpt: blog.excerpt,
      content: blog.content,
      imageUrl: blog.imageUrl,
      tags: blog.tags.join(", "),
      published: blog.published,
      author: blog.author,
    });
    
    const isBase64 = blog.imageUrl.startsWith('data:image');
    setUploadMode(isBase64 ? "upload" : "url");
    
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this blog post?")) return;
    
    try {
      await deleteBlog(id);
      toast({ title: "✅ Blog post deleted successfully" });
      fetchBlogs();
    } catch (error) {
      toast({ 
        title: "❌ Error", 
        description: "Failed to delete blog post", 
        variant: "destructive" 
      });
    }
  };

  const handleTogglePublish = async (blog: Blog) => {
    try {
      await updateBlog(blog.id, { published: !blog.published });
      toast({ 
        title: blog.published ? "✅ Blog unpublished" : "✅ Blog published" 
      });
      fetchBlogs();
    } catch (error) {
      toast({ 
        title: "❌ Error", 
        description: "Failed to update blog post", 
        variant: "destructive" 
      });
    }
  };

  const resetForm = () => {
    setEditingBlog(null);
    setUploadMode("url");
    setForm({
      title: "",
      excerpt: "",
      content: "",
      imageUrl: "",
      tags: "",
      published: false,
      author: userData?.name || "",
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

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "N/A";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <AdminLayout title="Blog">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Blog Posts</h1>
          <p className="text-gray-600">Manage your blog articles and content</p>
        </div>
        
        {/* Dialog for creating/editing blog posts */}
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="h-4 w-4 mr-2" />
              New Post
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingBlog ? "Edit Blog Post" : "New Blog Post"}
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
                    placeholder="e.g., Summer Fashion Trends 2024"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="author">Author</Label>
                  <Input
                    id="author"
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    placeholder="Author name"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="excerpt">Excerpt</Label>
                <Textarea
                  id="excerpt"
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  placeholder="Short summary for preview..."
                  rows={3}
                />
                <p className="text-xs text-gray-500 mt-1">
                  This will be shown in blog listings and meta descriptions
                </p>
              </div>

              <div>
                <Label htmlFor="content">Content *</Label>
                <Textarea
                  id="content"
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Write your blog content here..."
                  rows={12}
                  className="font-mono text-sm"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Supports Markdown formatting
                </p>
              </div>

              {/* Featured Image Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Featured Image *</Label>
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
                      placeholder="https://example.com/blog-image.jpg"
                      required={uploadMode === "url"}
                    />
                    <p className="text-xs text-gray-500">
                      Recommended: 1200x630px for optimal display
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
                      id="blog-file-upload"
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
                        Supports: JPG, PNG, WebP, GIF (Max 10MB)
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
                        alt="Blog image preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "https://via.placeholder.com/600x300?text=Invalid+Image";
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
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="tags">Tags</Label>
                <Input
                  id="tags"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="fashion, luxury, lifestyle, trends"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Comma separated tags for categorization
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  checked={form.published}
                  onCheckedChange={(checked) => setForm({ ...form, published: checked })}
                />
                <Label>Publish immediately (visible to public)</Label>
              </div>

              <div className="flex gap-2 pt-4">
                <Button 
                  type="submit" 
                  className="flex-1 bg-primary hover:bg-primary/90"
                  disabled={uploading}
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Uploading...
                    </>
                  ) : (
                    editingBlog ? "Update Post" : "Create Post"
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

      {/* Blog Posts List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-gray-600 mt-2">Loading blog posts...</p>
        </div>
      ) : blogs.length === 0 ? (
        <Card className="border-2 border-dashed">
          <CardContent className="p-12 text-center">
            <ImageIcon className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Blog Posts Yet</h3>
            <p className="text-gray-600 mb-4">Create your first blog post to share with your audience</p>
            
            {/* Dialog for creating first post - This DialogTrigger is OUTSIDE the main Dialog */}
            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90">
                  <Plus className="h-4 w-4 mr-2" />
                  Write Your First Post
                </Button>
              </DialogTrigger>
            </Dialog>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Stats */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="grid grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary">{blogs.length}</p>
                <p className="text-sm text-gray-600">Total Posts</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-600">
                  {blogs.filter(b => b.published).length}
                </p>
                <p className="text-sm text-gray-600">Published</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-yellow-600">
                  {blogs.filter(b => !b.published).length}
                </p>
                <p className="text-sm text-gray-600">Drafts</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-blue-600">
                  {new Set(blogs.flatMap(b => b.tags)).size}
                </p>
                <p className="text-sm text-gray-600">Unique Tags</p>
              </div>
            </div>
          </div>

          {/* Blog Posts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog) => (
              <Card 
                key={blog.id} 
                className={`border hover:shadow-lg transition-all overflow-hidden ${
                  !blog.published ? "border-yellow-200 bg-yellow-50/30" : ""
                }`}
              >
                {/* Blog Image */}
                <div className="aspect-video relative overflow-hidden">
                  <img
                    src={blog.imageUrl}
                    alt={blog.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.currentTarget.src = "https://via.placeholder.com/400x225?text=Blog+Image";
                    }}
                  />
                  <div className="absolute top-3 right-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      blog.published 
                        ? "bg-green-100 text-green-800 border border-green-200" 
                        : "bg-yellow-100 text-yellow-800 border border-yellow-200"
                    }`}>
                      {blog.published ? "Published" : "Draft"}
                    </span>
                  </div>
                </div>
                
                {/* Blog Content */}
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-bold text-lg mb-1 line-clamp-2 hover:text-primary cursor-pointer">
                        {blog.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                        {blog.excerpt}
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>{blog.author || "Admin"}</span>
                      <span>{formatDate(blog.createdAt)}</span>
                    </div>
                    
                    {/* Tags */}
                    {blog.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {blog.tags.slice(0, 3).map((tag) => (
                          <span 
                            key={tag} 
                            className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                        {blog.tags.length > 3 && (
                          <span className="text-xs px-2 py-1 text-gray-500">
                            +{blog.tags.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                    
                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleEdit(blog)}
                      >
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleTogglePublish(blog)}
                        title={blog.published ? "Unpublish" : "Publish"}
                      >
                        {blog.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDelete(blog.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminBlog;