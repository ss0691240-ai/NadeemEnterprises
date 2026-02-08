import { useEffect, useState } from "react";
import { Search, Shield, Ban, ShieldCheck } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { getUsers, updateUserRole, toggleUserBlock, AppUser } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";

const AdminUsers = () => {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, role: "user" | "admin") => {
    try {
      await updateUserRole(userId, role);
      toast({ title: `User role updated to ${role}` });
      fetchUsers();
    } catch (error) {
      toast({ title: "Error updating role", variant: "destructive" });
    }
  };

  const handleToggleBlock = async (userId: string, blocked: boolean) => {
    try {
      await toggleUserBlock(userId, blocked);
      toast({ title: blocked ? "User blocked" : "User unblocked" });
      fetchUsers();
    } catch (error) {
      toast({ title: "Error updating user", variant: "destructive" });
    }
  };

  const filteredUsers = users.filter((user) =>
    user.name?.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout title="Users">
      <div className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-secondary border-border"
          />
        </div>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading users...</p>
      ) : filteredUsers.length === 0 ? (
        <Card className="bg-card border-border">
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">No users found.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full bg-card rounded-lg border border-border">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">User</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Role</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Status</th>
                <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Joined</th>
                <th className="text-right py-4 px-4 text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-border hover:bg-secondary/50">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        {user.name?.charAt(0) || user.email.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium">{user.name || "No name"}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value as "user" | "admin")}
                      className={`text-xs px-2 py-1 rounded-full border-0 cursor-pointer ${
                        user.role === "admin" 
                          ? "bg-primary/20 text-primary" 
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      user.blocked 
                        ? "bg-red-500/20 text-red-500" 
                        : "bg-green-500/20 text-green-500"
                    }`}>
                      {user.blocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm text-muted-foreground">
                    {user.createdAt?.toDate().toLocaleDateString()}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex justify-end gap-2">
                      {user.blocked ? (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleToggleBlock(user.id, false)}
                          className="text-green-500 hover:text-green-600"
                        >
                          <ShieldCheck className="h-4 w-4 mr-2" />
                          Unblock
                        </Button>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleToggleBlock(user.id, true)}
                          className="text-red-500 hover:text-red-600"
                        >
                          <Ban className="h-4 w-4 mr-2" />
                          Block
                        </Button>
                      )}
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

export default AdminUsers;
