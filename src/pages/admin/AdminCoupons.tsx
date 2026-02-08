import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { getCoupons, addCoupon, updateCoupon, deleteCoupon, Coupon } from "@/lib/firestore";
import { Timestamp } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const { toast } = useToast();

  const [form, setForm] = useState({
    code: "",
    discountType: "percentage" as "percentage" | "fixed",
    discountValue: "",
    minPurchase: "",
    expiryDate: "",
    usageLimit: "",
    active: true,
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const data = await getCoupons();
      setCoupons(data);
    } catch (error) {
      console.error("Error fetching coupons:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const couponData = {
      code: form.code.toUpperCase(),
      discountType: form.discountType,
      discountValue: parseFloat(form.discountValue),
      minPurchase: parseFloat(form.minPurchase) || 0,
      expiryDate: Timestamp.fromDate(new Date(form.expiryDate)),
      usageLimit: parseInt(form.usageLimit) || 999999,
      usedCount: editingCoupon?.usedCount || 0,
      active: form.active,
    };

    try {
      if (editingCoupon) {
        await updateCoupon(editingCoupon.id, couponData);
        toast({ title: "Coupon updated successfully" });
      } else {
        await addCoupon(couponData as any);
        toast({ title: "Coupon created successfully" });
      }
      
      setDialogOpen(false);
      resetForm();
      fetchCoupons();
    } catch (error) {
      toast({ title: "Error saving coupon", variant: "destructive" });
    }
  };

  const handleEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setForm({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue.toString(),
      minPurchase: coupon.minPurchase.toString(),
      expiryDate: coupon.expiryDate.toDate().toISOString().split("T")[0],
      usageLimit: coupon.usageLimit.toString(),
      active: coupon.active,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return;
    
    try {
      await deleteCoupon(id);
      toast({ title: "Coupon deleted successfully" });
      fetchCoupons();
    } catch (error) {
      toast({ title: "Error deleting coupon", variant: "destructive" });
    }
  };

  const handleToggleActive = async (coupon: Coupon) => {
    try {
      await updateCoupon(coupon.id, { active: !coupon.active });
      toast({ title: coupon.active ? "Coupon deactivated" : "Coupon activated" });
      fetchCoupons();
    } catch (error) {
      toast({ title: "Error updating coupon", variant: "destructive" });
    }
  };

  const resetForm = () => {
    setEditingCoupon(null);
    setForm({
      code: "",
      discountType: "percentage",
      discountValue: "",
      minPurchase: "",
      expiryDate: "",
      usageLimit: "",
      active: true,
    });
  };

  const isExpired = (date: Timestamp) => date.toDate() < new Date();

  return (
    <AdminLayout title="Coupons">
      <div className="flex justify-end mb-6">
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button variant="gold">
              <Plus className="h-4 w-4 mr-2" />
              Create Coupon
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingCoupon ? "Edit Coupon" : "Create New Coupon"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Coupon Code</Label>
                <Input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  className="bg-secondary border-border uppercase"
                  placeholder="SUMMER20"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Discount Type</Label>
                  <select
                    value={form.discountType}
                    onChange={(e) => setForm({ ...form, discountType: e.target.value as any })}
                    className="w-full h-10 px-3 bg-secondary border border-border rounded-md"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (Rs)</option>
                  </select>
                </div>
                <div>
                  <Label>Discount Value</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={form.discountValue}
                    onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                    className="bg-secondary border-border"
                    placeholder={form.discountType === "percentage" ? "20" : "50"}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Min. Purchase (Rs)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={form.minPurchase}
                    onChange={(e) => setForm({ ...form, minPurchase: e.target.value })}
                    className="bg-secondary border-border"
                    placeholder="100"
                  />
                </div>
                <div>
                  <Label>Usage Limit</Label>
                  <Input
                    type="number"
                    value={form.usageLimit}
                    onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                    className="bg-secondary border-border"
                    placeholder="100"
                  />
                </div>
              </div>
              <div>
                <Label>Expiry Date</Label>
                <Input
                  type="date"
                  value={form.expiryDate}
                  onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                  className="bg-secondary border-border"
                  required
                />
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={form.active}
                  onCheckedChange={(checked) => setForm({ ...form, active: checked })}
                />
                <Label>Active</Label>
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="submit" variant="gold" className="flex-1">
                  {editingCoupon ? "Update Coupon" : "Create Coupon"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading coupons...</p>
      ) : coupons.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">No coupons found. Create your first coupon!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full bg-card rounded-lg border border-border">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Code</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Discount</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Min. Purchase</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Usage</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Expires</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-right py-4 px-4 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="border-b border-border hover:bg-secondary/50">
                  <td className="py-4 px-4">
                    <span className="font-mono font-bold text-primary">{coupon.code}</span>
                  </td>
                  <td className="py-4 px-4">
                    {coupon.discountType === "percentage" 
                      ? `${coupon.discountValue}%` 
                      : `$${coupon.discountValue}`}
                  </td>
                  <td className="py-4 px-4 text-sm">
                    {coupon.minPurchase > 0 ? `$${coupon.minPurchase}` : "-"}
                  </td>
                  <td className="py-4 px-4 text-sm">
                    {coupon.usedCount} / {coupon.usageLimit}
                  </td>
                  <td className="py-4 px-4 text-sm">
                    <span className={isExpired(coupon.expiryDate) ? "text-red-500" : ""}>
                      {coupon.expiryDate.toDate().toLocaleDateString()}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      !coupon.active 
                        ? "bg-secondary text-muted-foreground"
                        : isExpired(coupon.expiryDate) 
                          ? "bg-red-500/20 text-red-500" 
                          : "bg-green-500/20 text-green-500"
                    }`}>
                      {!coupon.active ? "Inactive" : isExpired(coupon.expiryDate) ? "Expired" : "Active"}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex justify-end gap-2">
                      <Switch
                        checked={coupon.active}
                        onCheckedChange={() => handleToggleActive(coupon)}
                      />
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(coupon)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleDelete(coupon.id)}
                        className="hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminCoupons;
// Rs