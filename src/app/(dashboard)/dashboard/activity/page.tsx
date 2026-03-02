"use client";

import { useEffect, useState } from "react";
import { collection, query, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Activity, Search, AlertCircle, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type ChildProfile = {
  id: string;
  name: string;
};

type ActivityLog = {
  id: string;
  timestamp: string;
  child: string;
  event: string;
  type: "blocked" | "allowed" | "warning";
  description: string;
};

const mockLogs: ActivityLog[] = [
  {
    id: "1",
    timestamp: "2024-03-02 14:32",
    child: "Ali",
    event: "YouTube blocked",
    type: "blocked",
    description: "App blocked due to content policy",
  },
  {
    id: "2",
    timestamp: "2024-03-02 13:15",
    child: "Fatima",
    event: "Instagram allowed",
    type: "allowed",
    description: "User accessed social media",
  },
  {
    id: "3",
    timestamp: "2024-03-02 12:48",
    child: "Ali",
    event: "Suspicious activity detected",
    type: "warning",
    description: "Multiple failed unlock attempts",
  },
  {
    id: "4",
    timestamp: "2024-03-02 11:22",
    child: "Hassan",
    event: "Gaming site blocked",
    type: "blocked",
    description: "Website blocked (Gambling category)",
  },
  {
    id: "5",
    timestamp: "2024-03-02 10:45",
    child: "Fatima",
    event: "Device screen time limit reached",
    type: "warning",
    description: "Maximum daily usage time exceeded",
  },
  {
    id: "6",
    timestamp: "2024-03-02 09:30",
    child: "Ali",
    event: "TikTok allowed",
    type: "allowed",
    description: "User accessed media app",
  },
];

export default function ActivityPage() {
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedChild, setSelectedChild] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");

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

  const filteredLogs = mockLogs.filter((log) => {
    const matchesSearch = log.event.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesChild = selectedChild === "all" || log.child === selectedChild;
    const matchesType = selectedType === "all" || log.type === selectedType;
    return matchesSearch && matchesChild && matchesType;
  });

  const getTypeColor = (type: string) => {
    switch (type) {
      case "blocked":
        return "destructive";
      case "allowed":
        return "default";
      case "warning":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "blocked":
        return "🚫";
      case "allowed":
        return "✅";
      case "warning":
        return "⚠️";
      default:
        return "📋";
    }
  };

  if (loading) return (
    <div className="space-y-8">
      <div className="h-10 bg-muted animate-pulse rounded" />
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <Card key={i} className="h-20 animate-pulse bg-muted" />
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold font-headline">Activity Logs</h1>
        <p className="text-muted-foreground">Monitor and review all activities across your children's devices.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-red-100">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Blocked Today</p>
                <p className="text-2xl font-bold">8</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-green-100">
                <Activity className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Allowed Today</p>
                <p className="text-2xl font-bold">24</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-orange-100">
                <AlertCircle className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Warnings</p>
                <p className="text-2xl font-bold">2</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-blue-100">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Last Update</p>
                <p className="text-2xl font-bold">now</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search activities..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <Select value={selectedChild} onValueChange={setSelectedChild}>
            <SelectTrigger>
              <SelectValue placeholder="All Children" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Children</SelectItem>
              {children.map((child) => (
                <SelectItem key={child.id} value={child.name}>
                  {child.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger>
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
              <SelectItem value="allowed">Allowed</SelectItem>
              <SelectItem value="warning">Warnings</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filteredLogs.length === 0 ? (
          <Card className="py-12 text-center border-2 border-dashed">
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="p-3 bg-primary/10 rounded-full">
                <Activity className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold">No activities found</p>
                <p className="text-sm text-muted-foreground">No logs match your current filters.</p>
              </div>
            </div>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredLogs.map((log) => (
              <Card key={log.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="text-2xl">{getTypeIcon(log.type)}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-semibold">{log.event}</p>
                        <Badge variant={getTypeColor(log.type) as any}>
                          {log.type.charAt(0).toUpperCase() + log.type.slice(1)}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{log.description}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{log.child}</span>
                        <span>{log.timestamp}</span>
                      </div>
                    </div>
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
