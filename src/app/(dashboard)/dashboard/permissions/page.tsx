"use client";

import { useEffect, useState } from "react";
import { collection, query, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

type ChildProfile = {
  id: string;
  name: string;
};

type Permission = {
  id: string;
  name: string;
  description: string;
  category: string;
  granted: boolean;
};

const defaultPermissions: Permission[] = [
  {
    id: "1",
    name: "View Activity Logs",
    description: "See all activities and monitoring logs",
    category: "Monitoring",
    granted: true,
  },
  {
    id: "2",
    name: "Block Apps",
    description: "Block or unblock applications",
    category: "Restrictions",
    granted: true,
  },
  {
    id: "3",
    name: "Block Websites",
    description: "Manage website blocklist",
    category: "Restrictions",
    granted: true,
  },
  {
    id: "4",
    name: "Set Screen Time Limits",
    description: "Configure daily usage limits",
    category: "Controls",
    granted: true,
  },
  {
    id: "5",
    name: "Configure Alerts",
    description: "Set up notifications and alerts",
    category: "Notifications",
    granted: true,
  },
  {
    id: "6",
    name: "Delete Child Profile",
    description: "Remove a child profile permanently",
    category: "Account",
    granted: false,
  },
  {
    id: "7",
    name: "View Reports",
    description: "Access analytics and reports",
    category: "Reporting",
    granted: true,
  },
  {
    id: "8",
    name: "Manage Account Settings",
    description: "Edit account and billing information",
    category: "Account",
    granted: true,
  },
];

export default function PermissionsPage() {
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [permissions, setPermissions] = useState<Permission[]>(defaultPermissions);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(collection(db, `parents/${auth.currentUser.uid}/children`));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name,
      })) as ChildProfile[];
      setChildren(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const togglePermission = (id: string) => {
    setPermissions((prev) =>
      prev.map((perm) =>
        perm.id === id ? { ...perm, granted: !perm.granted } : perm
      )
    );
  };

  const categories = [...new Set(permissions.map((p) => p.category))];
  const grantedCount = permissions.filter((p) => p.granted).length;

  if (loading) return (
    <div className="space-y-8">
      <div className="h-10 bg-muted animate-pulse rounded" />
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="h-20 animate-pulse bg-muted" />
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold font-headline">Permissions</h1>
        <p className="text-muted-foreground">Manage access levels and permissions for your account.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-green-100">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Granted</p>
                <p className="text-2xl font-bold">{grantedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-red-100">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Restricted</p>
                <p className="text-2xl font-bold">{permissions.length - grantedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-blue-100">
                <Shield className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Account Role</p>
                <p className="text-2xl font-bold">Admin</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4 flex gap-3">
          <Shield className="h-5 w-5 text-blue-600 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium">Full Account Access</p>
            <p className="text-sm text-muted-foreground">As the account owner, you have full access to all features and permissions.</p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {categories.map((category) => (
          <div key={category} className="space-y-4">
            <h3 className="text-lg font-bold">{category}</h3>
            <div className="space-y-2">
              {permissions
                .filter((p) => p.category === category)
                .map((perm) => (
                  <Card
                    key={perm.id}
                    className="hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => togglePermission(perm.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold">{perm.name}</p>
                            {perm.granted ? (
                              <Badge className="bg-green-100 text-green-700">Granted</Badge>
                            ) : (
                              <Badge variant="outline" className="text-red-600 border-red-200">Restricted</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{perm.description}</p>
                        </div>
                        <div className="ml-4">
                          {perm.granted ? (
                            <CheckCircle2 className="h-6 w-6 text-green-600" />
                          ) : (
                            <XCircle className="h-6 w-6 text-red-600" />
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
            <Separator />
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <Button>Save Changes</Button>
        <Button variant="outline">Reset to Default</Button>
      </div>
    </div>
  );
}
