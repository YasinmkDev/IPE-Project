"use client";

import { useEffect, useState } from "react";
import { collection, query, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Smartphone, Search, AlertCircle, Plus } from "lucide-react";

type ChildProfile = {
  id: string;
  name: string;
  ageGroup: string;
  blockedApps?: string[];
  linkedAt: any;
};

export default function AppManagementPage() {
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(collection(db, `parents/${auth.currentUser.uid}/children`));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as ChildProfile[];
      setChildren(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const allBlockedApps = children.flatMap((child) => 
    (child.blockedApps || []).map((app) => ({ app, child: child.name }))
  );

  const filteredApps = allBlockedApps.filter((item) =>
    item.app.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const uniqueApps = [...new Set(allBlockedApps.map((item) => item.app))];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">App Management</h1>
          <p className="text-muted-foreground">Block and manage applications across all children's devices.</p>
        </div>
        <Button className="flex items-center gap-2 shadow-lg">
          <Plus className="h-5 w-5" />
          Block App
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-blue-100">
                <Smartphone className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Total Apps</p>
                <p className="text-2xl font-bold">{uniqueApps.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-green-100">
                <Smartphone className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Linked Devices</p>
                <p className="text-2xl font-bold">{children.filter((c) => c.linkedAt).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-purple-100">
                <Smartphone className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Profiles</p>
                <p className="text-2xl font-bold">{children.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-red-100">
                <Smartphone className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Policies</p>
                <p className="text-2xl font-bold">{children.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search blocked applications..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="h-16 animate-pulse bg-muted" />
            ))}
          </div>
        ) : filteredApps.length === 0 ? (
          <Card className="py-12 text-center border-2 border-dashed">
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="p-3 bg-primary/10 rounded-full">
                <AlertCircle className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold">No applications blocked</p>
                <p className="text-sm text-muted-foreground">Get started by blocking applications for your children.</p>
              </div>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredApps.map((item, idx) => (
              <Card
                key={idx}
                className="hover:shadow-md transition-shadow cursor-pointer"
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Smartphone className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{item.app}</p>
                      <p className="text-xs text-muted-foreground">Blocked for {item.child}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Manage
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
