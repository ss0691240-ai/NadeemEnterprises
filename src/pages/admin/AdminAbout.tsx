// pages/admin/AdminAbout.tsx
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  Save, 
  Plus, 
  Trash2, 
  Upload, 
  X,
  User,
  Briefcase,
  FileText,
  Users,
  Globe,
  Award,
  Target,
  Heart,
  Star,
  Shield,
  Truck,
  Eye,
  BarChart3,
  Megaphone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  getAboutData, 
  createAboutData, 
  updateAboutData 
} from "@/lib/about";
import { AboutData } from "@/types/about";
import { useToast } from "@/hooks/use-toast";
import AdminLayout from "@/components/admin/AdminLayout";

// Icon options for dropdown
const iconOptions = [
  { value: "Users", label: "Users", icon: <Users className="h-4 w-4" /> },
  { value: "Globe", label: "Globe", icon: <Globe className="h-4 w-4" /> },
  { value: "Award", label: "Award", icon: <Award className="h-4 w-4" /> },
  { value: "Target", label: "Target", icon: <Target className="h-4 w-4" /> },
  { value: "Heart", label: "Heart", icon: <Heart className="h-4 w-4" /> },
  { value: "Star", label: "Star", icon: <Star className="h-4 w-4" /> },
  { value: "Shield", label: "Shield", icon: <Shield className="h-4 w-4" /> },
  { value: "Truck", label: "Truck", icon: <Truck className="h-4 w-4" /> },
];

const aboutSchema = z.object({
  title: z.string().min(1, "Title is required"),
  subtitle: z.string().min(1, "Subtitle is required"),
  description: z.string().min(1, "Description is required"),
  mainImage: z.string().url("Valid URL required"),
  missionTitle: z.string().min(1, "Mission title is required"),
  missionDescription: z.string().min(1, "Mission description is required"),
  missionPoints: z.array(z.string()).min(1, "At least one mission point is required"),
  featuredStats: z.array(z.object({
    icon: z.string(),
    value: z.string(),
    label: z.string()
  })).min(1, "At least one stat is required"),
  coreValues: z.array(z.object({
    icon: z.string(),
    title: z.string(),
    description: z.string()
  })).min(1, "At least one core value is required"),
  teamMembers: z.array(z.object({
    name: z.string().min(1, "Name is required"),
    role: z.string().min(1, "Role is required"),
    image: z.string().url("Valid image URL required"),
    bio: z.string().min(1, "Bio is required")
  })),
  ctaTitle: z.string().min(1, "CTA title is required"),
  ctaDescription: z.string().min(1, "CTA description is required"),
  isActive: z.boolean()
});

type AboutFormData = z.infer<typeof aboutSchema>;

const AdminAbout = () => {
  const [aboutData, setAboutData] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<AboutFormData>({
    resolver: zodResolver(aboutSchema),
    defaultValues: {
      title: "",
      subtitle: "",
      description: "",
      mainImage: "",
      missionTitle: "",
      missionDescription: "",
      missionPoints: [""],
      featuredStats: [{ icon: "Users", value: "", label: "" }],
      coreValues: [{ icon: "Heart", title: "", description: "" }],
      teamMembers: [],
      ctaTitle: "",
      ctaDescription: "",
      isActive: true
    }
  });

  useEffect(() => {
    fetchAboutData();
  }, []);

  const fetchAboutData = async () => {
    try {
      const data = await getAboutData();
      if (data) {
        setAboutData(data);
        reset(data);
      } else {
        // No data exists, show empty form
        reset({
          title: "",
          subtitle: "",
          description: "",
          mainImage: "",
          missionTitle: "",
          missionDescription: "",
          missionPoints: [""],
          featuredStats: [{ icon: "Users", value: "", label: "" }],
          coreValues: [{ icon: "Heart", title: "", description: "" }],
          teamMembers: [],
          ctaTitle: "",
          ctaDescription: "",
          isActive: true
        });
      }
    } catch (error) {
      console.error("Error fetching about data:", error);
      toast({
        title: "❌ Error",
        description: "Failed to load about data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: AboutFormData) => {
    setSaving(true);
    try {
      if (aboutData) {
        await updateAboutData(aboutData.id, data);
        toast({
          title: "✅ Success",
          description: "About section updated successfully",
        });
      } else {
        await createAboutData(data);
        toast({
          title: "✅ Success",
          description: "About section created successfully",
        });
      }
      await fetchAboutData();
    } catch (error) {
      toast({
        title: "❌ Error",
        description: "Failed to save about section",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const addMissionPoint = () => {
    const currentPoints = watch("missionPoints") || [];
    setValue("missionPoints", [...currentPoints, ""]);
  };

  const removeMissionPoint = (index: number) => {
    const currentPoints = watch("missionPoints") || [];
    if (currentPoints.length > 1) {
      setValue("missionPoints", currentPoints.filter((_, i) => i !== index));
    }
  };

  const addStat = () => {
    const currentStats = watch("featuredStats") || [];
    setValue("featuredStats", [...currentStats, { icon: "Users", value: "", label: "" }]);
  };

  const removeStat = (index: number) => {
    const currentStats = watch("featuredStats") || [];
    if (currentStats.length > 1) {
      setValue("featuredStats", currentStats.filter((_, i) => i !== index));
    }
  };

  const addCoreValue = () => {
    const currentValues = watch("coreValues") || [];
    setValue("coreValues", [...currentValues, { icon: "Heart", title: "", description: "" }]);
  };

  const removeCoreValue = (index: number) => {
    const currentValues = watch("coreValues") || [];
    if (currentValues.length > 1) {
      setValue("coreValues", currentValues.filter((_, i) => i !== index));
    }
  };

  const addTeamMember = () => {
    const currentMembers = watch("teamMembers") || [];
    setValue("teamMembers", [...currentMembers, { 
      name: "", 
      role: "", 
      image: "",
      bio: "" 
    }]);
  };

  const removeTeamMember = (index: number) => {
    const currentMembers = watch("teamMembers") || [];
    setValue("teamMembers", currentMembers.filter((_, i) => i !== index));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading about section...</p>
        </div>
      </div>
    );
  }

  const hasData = watch("title") && watch("description") && watch("mainImage");

  return (
    <AdminLayout>
    <div className="container mx-auto p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">About Section Management</h1>
          <p className="text-gray-600">Manage your about page content including team members</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg">
            <Switch 
              checked={watch("isActive")} 
              onCheckedChange={(checked) => setValue("isActive", checked)}
              id="active-toggle"
            />
            <Label htmlFor="active-toggle" className="cursor-pointer">
              {watch("isActive") ? "✅ Active" : "❌ Inactive"}
            </Label>
          </div>
          <Button 
            onClick={handleSubmit(onSubmit)} 
            disabled={saving}
            className="bg-primary hover:bg-primary/90"
          >
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {!hasData && (
        <Card className="mb-6 border-yellow-200 bg-yellow-50">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-full">
                <Megaphone className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <h3 className="font-semibold text-yellow-800">No Data Found</h3>
                <p className="text-yellow-700 text-sm">
                  Start by filling the form below to create your About section. All fields are required.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <Tabs defaultValue="general" className="space-y-6">
          <TabsList className="grid grid-cols-2 lg:grid-cols-6 gap-2">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="mission">Mission</TabsTrigger>
            <TabsTrigger value="stats">Stats</TabsTrigger>
            <TabsTrigger value="values">Values</TabsTrigger>
            <TabsTrigger value="team">Team</TabsTrigger>
            <TabsTrigger value="cta">CTA</TabsTrigger>
          </TabsList>

          {/* General Tab */}
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  General Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label htmlFor="title">Title *</Label>
                    <Input 
                      id="title"
                      {...register("title")} 
                      placeholder="e.g., Our Story"
                    />
                    {errors.title && <p className="text-red-500 text-sm">{errors.title.message}</p>}
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="subtitle">Subtitle *</Label>
                    <Input 
                      id="subtitle"
                      {...register("subtitle")} 
                      placeholder="e.g., Crafting Excellence Since 2018"
                    />
                    {errors.subtitle && <p className="text-red-500 text-sm">{errors.subtitle.message}</p>}
                  </div>
                </div>
                
                <div className="space-y-3">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea 
                    id="description"
                    {...register("description")} 
                    rows={4} 
                    placeholder="Write about your company..."
                  />
                  {errors.description && <p className="text-red-500 text-sm">{errors.description.message}</p>}
                </div>

                <div className="space-y-3">
                  <Label htmlFor="mainImage">Main Image URL *</Label>
                  <div className="flex gap-2">
                    <Input 
                      id="mainImage"
                      {...register("mainImage")} 
                      placeholder="https://images.unsplash.com/photo-..."
                    />
                    <Button type="button" variant="outline" size="icon">
                      <Upload className="h-4 w-4" />
                    </Button>
                  </div>
                  {errors.mainImage && <p className="text-red-500 text-sm">{errors.mainImage.message}</p>}
                  {watch("mainImage") && (
                    <div className="mt-3">
                      <p className="text-sm text-gray-600 mb-2">Preview:</p>
                      <img 
                        src={watch("mainImage")} 
                        alt="Preview" 
                        className="h-48 w-full object-cover rounded-lg border"
                        onError={(e) => {
                          e.currentTarget.src = "https://via.placeholder.com/400x300?text=Invalid+Image+URL";
                        }}
                      />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Mission Tab */}
          <TabsContent value="mission">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Mission Section
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="missionTitle">Mission Title *</Label>
                  <Input 
                    id="missionTitle"
                    {...register("missionTitle")} 
                    placeholder="e.g., Our Mission"
                  />
                  {errors.missionTitle && <p className="text-red-500 text-sm">{errors.missionTitle.message}</p>}
                </div>

                <div className="space-y-3">
                  <Label htmlFor="missionDescription">Mission Description *</Label>
                  <Textarea 
                    id="missionDescription"
                    {...register("missionDescription")} 
                    rows={3} 
                    placeholder="Describe your mission..."
                  />
                  {errors.missionDescription && <p className="text-red-500 text-sm">{errors.missionDescription.message}</p>}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Mission Points *</Label>
                    <Button type="button" onClick={addMissionPoint} variant="outline" size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Point
                    </Button>
                  </div>
                  
                  <div className="space-y-3">
                    {watch("missionPoints")?.map((_, index) => (
                      <div key={index} className="flex gap-2 items-start">
                        <div className="flex-1">
                          <Input 
                            {...register(`missionPoints.${index}`)}
                            placeholder="e.g., Premium Quality Products"
                          />
                          {errors.missionPoints?.[index] && (
                            <p className="text-red-500 text-sm">{errors.missionPoints[index]?.message}</p>
                          )}
                        </div>
                        {watch("missionPoints")?.length > 1 && (
                          <Button 
                            type="button" 
                            variant="destructive" 
                            size="icon"
                            onClick={() => removeMissionPoint(index)}
                            className="mt-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Stats Tab */}
          <TabsContent value="stats">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Featured Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Button type="button" onClick={addStat} variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Stat
                </Button>

                <div className="space-y-4">
                  {watch("featuredStats")?.map((_, index) => (
                    <Card key={index} className="p-4 relative">
                      {watch("featuredStats")?.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute top-2 right-2"
                          onClick={() => removeStat(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                      
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>Icon</Label>
                          <div className="relative">
                            <select
                              className="w-full px-3 py-2 border rounded-md"
                              {...register(`featuredStats.${index}.icon`)}
                            >
                              <option value="">Select Icon</option>
                              {iconOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                            <div className="absolute right-3 top-2.5">
                              {iconOptions.find(opt => opt.value === watch(`featuredStats.${index}.icon`))?.icon}
                            </div>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <Label>Value *</Label>
                          <Input 
                            {...register(`featuredStats.${index}.value`)} 
                            placeholder="e.g., 10,000+"
                          />
                          {errors.featuredStats?.[index]?.value && (
                            <p className="text-red-500 text-sm">{errors.featuredStats[index]?.value?.message}</p>
                          )}
                        </div>
                        
                        <div className="space-y-2">
                          <Label>Label *</Label>
                          <Input 
                            {...register(`featuredStats.${index}.label`)} 
                            placeholder="e.g., Happy Customers"
                          />
                          {errors.featuredStats?.[index]?.label && (
                            <p className="text-red-500 text-sm">{errors.featuredStats[index]?.label?.message}</p>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Values Tab */}
          <TabsContent value="values">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5" />
                  Core Values
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Button type="button" onClick={addCoreValue} variant="outline" className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add New Value
                </Button>

                <div className="space-y-4">
                  {watch("coreValues")?.map((_, index) => (
                    <Card key={index} className="p-4 relative">
                      {watch("coreValues")?.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute top-2 right-2"
                          onClick={() => removeCoreValue(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                      
                      <div className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Icon</Label>
                            <div className="relative">
                              <select
                                className="w-full px-3 py-2 border rounded-md"
                                {...register(`coreValues.${index}.icon`)}
                              >
                                <option value="">Select Icon</option>
                                {iconOptions.map((option) => (
                                  <option key={option.value} value={option.value}>
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                              <div className="absolute right-3 top-2.5">
                                {iconOptions.find(opt => opt.value === watch(`coreValues.${index}.icon`))?.icon}
                              </div>
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <Label>Title *</Label>
                            <Input 
                              {...register(`coreValues.${index}.title`)} 
                              placeholder="e.g., Customer First"
                            />
                            {errors.coreValues?.[index]?.title && (
                              <p className="text-red-500 text-sm">{errors.coreValues[index]?.title?.message}</p>
                            )}
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <Label>Description *</Label>
                          <Textarea 
                            {...register(`coreValues.${index}.description`)} 
                            rows={2}
                            placeholder="Describe this value..."
                          />
                          {errors.coreValues?.[index]?.description && (
                            <p className="text-red-500 text-sm">{errors.coreValues[index]?.description?.message}</p>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Team Tab */}
          <TabsContent value="team">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Team Members
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center p-4 border-2 border-dashed rounded-lg mb-4">
                  <Users className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                  <p className="text-gray-600 mb-3">No team members added yet</p>
                  <Button type="button" onClick={addTeamMember} variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Team Member
                  </Button>
                </div>

                <div className="space-y-6">
                  {watch("teamMembers")?.map((_, index) => (
                    <Card key={index} className="p-6 relative border-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute top-4 right-4"
                        onClick={() => removeTeamMember(index)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                      
                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Left Column - Image */}
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor={`teamImage-${index}`}>Profile Image URL *</Label>
                            <div className="flex gap-2 mt-1">
                              <Input 
                                id={`teamImage-${index}`}
                                {...register(`teamMembers.${index}.image`)} 
                                placeholder="https://example.com/profile.jpg"
                              />
                              <Button type="button" variant="outline" size="icon">
                                <Upload className="h-4 w-4" />
                              </Button>
                            </div>
                            {errors.teamMembers?.[index]?.image && (
                              <p className="text-red-500 text-sm">{errors.teamMembers[index]?.image?.message}</p>
                            )}
                          </div>
                          
                          {watch(`teamMembers.${index}.image`) ? (
                            <div className="mt-2">
                              <p className="text-sm text-gray-600 mb-2">Preview:</p>
                              <div className="relative h-48 w-48 mx-auto">
                                <img 
                                  src={watch(`teamMembers.${index}.image`)} 
                                  alt="Team member preview"
                                  className="h-full w-full object-cover rounded-lg border"
                                  onError={(e) => {
                                    e.currentTarget.src = "https://via.placeholder.com/200x200?text=Invalid+Image";
                                  }}
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="h-48 w-48 mx-auto border-2 border-dashed rounded-lg flex items-center justify-center bg-gray-50">
                              <div className="text-center">
                                <User className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                                <p className="text-sm text-gray-500">No image</p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Right Column - Details */}
                        <div className="space-y-4">
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor={`teamName-${index}`}>
                                <User className="inline h-4 w-4 mr-1" />
                                Name *
                              </Label>
                              <Input 
                                id={`teamName-${index}`}
                                {...register(`teamMembers.${index}.name`)} 
                                placeholder="e.g., Alex Johnson"
                              />
                              {errors.teamMembers?.[index]?.name && (
                                <p className="text-red-500 text-sm">{errors.teamMembers[index]?.name?.message}</p>
                              )}
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor={`teamRole-${index}`}>
                                <Briefcase className="inline h-4 w-4 mr-1" />
                                Role *
                              </Label>
                              <Input 
                                id={`teamRole-${index}`}
                                {...register(`teamMembers.${index}.role`)} 
                                placeholder="e.g., Founder & CEO"
                              />
                              {errors.teamMembers?.[index]?.role && (
                                <p className="text-red-500 text-sm">{errors.teamMembers[index]?.role?.message}</p>
                              )}
                            </div>
                          </div>
                          
                          <div className="space-y-2">
                            <Label htmlFor={`teamBio-${index}`}>
                              <FileText className="inline h-4 w-4 mr-1" />
                              Bio *
                            </Label>
                            <Textarea 
                              id={`teamBio-${index}`}
                              {...register(`teamMembers.${index}.bio`)} 
                              rows={3}
                              placeholder="e.g., 10+ years in e-commerce"
                            />
                            {errors.teamMembers?.[index]?.bio && (
                              <p className="text-red-500 text-sm">{errors.teamMembers[index]?.bio?.message}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                {watch("teamMembers")?.length > 0 && (
                  <Button type="button" onClick={addTeamMember} variant="outline" className="w-full mt-4">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Another Team Member
                  </Button>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* CTA Tab */}
          <TabsContent value="cta">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Megaphone className="h-5 w-5" />
                  Call to Action Section
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="ctaTitle">CTA Title *</Label>
                  <Input 
                    id="ctaTitle"
                    {...register("ctaTitle")} 
                    placeholder="e.g., Ready to Experience Excellence?"
                  />
                  {errors.ctaTitle && <p className="text-red-500 text-sm">{errors.ctaTitle.message}</p>}
                </div>

                <div className="space-y-3">
                  <Label htmlFor="ctaDescription">CTA Description *</Label>
                  <Textarea 
                    id="ctaDescription"
                    {...register("ctaDescription")} 
                    rows={3}
                    placeholder="Write your CTA description..."
                  />
                  {errors.ctaDescription && <p className="text-red-500 text-sm">{errors.ctaDescription.message}</p>}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </form>

      {/* Preview Section */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Live Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gradient-to-b from-gray-50 to-white rounded-xl p-8 border">
            {hasData ? (
              <>
                <div className="text-center mb-8">
                  <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-4">
                    <span className="text-sm font-semibold text-primary">{watch("title") || "Title"}</span>
                  </div>
                  <h2 className="text-3xl font-bold mb-4">{watch("subtitle") || "Subtitle"}</h2>
                  <p className="text-gray-600">{watch("description") || "Description will appear here"}</p>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  {watch("featuredStats")?.map((stat, index) => (
                    <div key={index} className="text-center p-4 bg-white rounded-lg border shadow-sm">
                      <div className="text-2xl font-bold text-primary mb-1">{stat.value || "Value"}</div>
                      <div className="text-sm text-gray-600">{stat.label || "Label"}</div>
                    </div>
                  ))}
                </div>

                {/* Team Preview */}
                {watch("teamMembers")?.length > 0 && (
                  <div className="mb-8">
                    <h3 className="text-2xl font-bold mb-6 text-center">Our Team</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {watch("teamMembers")?.map((member, index) => (
                        <div key={index} className="flex items-center gap-4 p-4 bg-white rounded-lg border">
                          <div className="h-16 w-16 rounded-full overflow-hidden bg-gray-200">
                            {member.image ? (
                              <img 
                                src={member.image} 
                                alt={member.name || "Team member"}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center bg-gray-100">
                                <User className="h-8 w-8 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div>
                            <h4 className="font-bold">{member.name || "Name"}</h4>
                            <p className="text-primary text-sm">{member.role || "Role"}</p>
                            <p className="text-gray-600 text-sm">{member.bio || "Bio"}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CTA Preview */}
                <div className="text-center p-6 bg-primary/5 rounded-xl">
                  <h3 className="text-2xl font-bold mb-3">{watch("ctaTitle") || "CTA Title"}</h3>
                  <p className="text-gray-600 mb-4">{watch("ctaDescription") || "CTA description will appear here"}</p>
                  <div className="flex gap-4 justify-center">
                    <Button className="bg-primary">Start Shopping</Button>
                    <Button variant="outline">Contact Us</Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <div className="inline-block p-4 bg-gray-100 rounded-full mb-4">
                  <Eye className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Preview Unavailable</h3>
                <p className="text-gray-600 max-w-md mx-auto">
                  Fill in the required fields above to see a live preview of your About section.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
    </AdminLayout>
  );
};

export default AdminAbout;