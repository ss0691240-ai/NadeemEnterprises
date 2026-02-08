import { useEffect, useState } from "react";
import { 
  DollarSign, 
  ShoppingCart, 
  Package, 
  Users, 
  TrendingUp,
  AlertTriangle
} from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOrders, getProducts, getUsers, Order } from "@/lib/firestore";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalUsers: 0,
    pendingOrders: 0,
    lowStockProducts: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [orders, products, users] = await Promise.all([
          getOrders(),
          getProducts(),
          getUsers(),
        ]);

        const totalRevenue = orders.reduce((sum, order) => sum + order.totalPrice, 0);
        const pendingOrders = orders.filter(o => o.status === "pending").length;
        const lowStockProducts = products.filter(p => p.stock < 10).length;

        setStats({
          totalRevenue,
          totalOrders: orders.length,
          totalProducts: products.length,
          totalUsers: users.length,
          pendingOrders,
          lowStockProducts,
        });

        setRecentOrders(orders.slice(0, 5));
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const statCards = [
    {
      title: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingCart,
      trend: "+8.2%",
    },
    {
      title: "Products",
      value: stats.totalProducts,
      icon: Package,
      trend: "+3",
    },
    {
      title: "Customers",
      value: stats.totalUsers,
      icon: Users,
      trend: "+24",
    },
  ];

  const statusColors = {
    pending: "bg-yellow-500/20 text-yellow-500",
    processing: "bg-blue-500/20 text-blue-500",
    shipped: "bg-purple-500/20 text-purple-500",
    delivered: "bg-green-500/20 text-green-500",
    cancelled: "bg-red-500/20 text-red-500",
  };

  return (
    <AdminLayout title="Dashboard">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => (
          <Card key={stat.title} className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <stat.icon className="h-6 w-6 text-primary" />
                </div>
              </div>
              <div className="flex items-center gap-1 mt-4 text-sm">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span className="text-green-500">{stat.trend}</span>
                <span className="text-muted-foreground">vs last month</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {stats.pendingOrders > 0 && (
          <Card className="bg-yellow-500/10 border-yellow-500/30">
            <CardContent className="p-6 flex items-center gap-4">
              <AlertTriangle className="h-8 w-8 text-yellow-500" />
              <div>
                <p className="font-semibold">{stats.pendingOrders} Pending Orders</p>
                <p className="text-sm text-muted-foreground">Orders waiting to be processed</p>
              </div>
            </CardContent>
          </Card>
        )}
        {stats.lowStockProducts > 0 && (
          <Card className="bg-red-500/10 border-red-500/30">
            <CardContent className="p-6 flex items-center gap-4">
              <Package className="h-8 w-8 text-red-500" />
              <div>
                <p className="font-semibold">{stats.lowStockProducts} Low Stock Items</p>
                <p className="text-sm text-muted-foreground">Products with less than 10 units</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Orders */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : recentOrders.length === 0 ? (
            <p className="text-muted-foreground">No orders yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Order ID</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Customer</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Total</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-border hover:bg-secondary/50">
                      <td className="py-3 px-4 text-sm font-mono">#{order.id.slice(0, 8)}</td>
                      <td className="py-3 px-4 text-sm">{order.userEmail}</td>
                      <td className="py-3 px-4 text-sm font-medium">${order.totalPrice.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-1 rounded-full ${statusColors[order.status]}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">
                        {order.createdAt?.toDate().toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </AdminLayout>
  );
};

export default AdminDashboard;
