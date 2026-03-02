"use client";

import { useEffect, useState } from "react";
import { collection, query, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Globe, Search, AlertCircle, Plus, ExternalLink } from "lucide-react";

type ChildProfile = {
  id: string;
  name: string;
  ageGroup: string;
  blockedWebsites?: string[];
  linkedAt: any;
};

export default function WebsiteBlockingPage() {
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

  const allBlockedWebsites = children.flatMap((child) =>
    (child.blockedWebsites || []).map((site) => ({ site, child: child.name }))
  );

  const filteredSites = allBlockedWebsites.filter((item) =>
    item.site.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const uniqueSites = [...new Set(allBlockedWebsites.map((item) => item.site))];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Website Blocking</h1>
          <p className="text-muted-foreground">Control and block websites across all children's devices.</p>
        </div>
        <Button className="flex items-center gap-2 shadow-lg">
          <Plus className="h-5 w-5" />
          Block Website
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-red-100">
                <Globe className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Blocked Sites</p>
                <p className="text-2xl font-bold">{uniqueSites.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-orange-100">
                <Globe className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Active Rules</p>
                <p className="text-2xl font-bold">{children.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-teal-100">
                <Globe className="h-6 w-6 text-teal-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Protected Profiles</p>
                <p className="text-2xl font-bold">{children.filter((c) => c.blockedWebsites?.length || 0 > 0).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search blocked websites..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Card key={i} className="h-16 animate-pulse bg-muted" />
            ))}
          </div>
        ) : filteredSites.length === 0 ? (
          <Card className="py-12 text-center border-2 border-dashed">
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="p-3 bg-primary/10 rounded-full">
                <AlertCircle className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold">No websites blocked</p>
                <p className="text-sm text-muted-foreground">Start protecting your children by blocking harmful websites.</p>
              </div>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredSites.map((item, idx) => (
              <Card
                key={idx}
                className="hover:shadow-md transition-shadow cursor-pointer"
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Globe className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium break-all">{item.site}</p>
                      <p className="text-xs text-muted-foreground">Blocked for {item.child}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      Unblock
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
