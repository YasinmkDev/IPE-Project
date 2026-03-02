"use client";

import { useEffect, useState } from "react";
import { collection, query, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, Bell, Smartphone, Clock, Toggle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type ChildProfile = {
  id: string;
  name: string;
};

type Alert = {
  id: string;
  title: string;
  description: string;
  type: "blocked_content" | "screen_time" | "device_activity" | "suspicious";
  child: string;
  enabled: boolean;
  threshold?: string;
};

const defaultAlerts: Alert[] = [
  {
    id: "1",
    title: "Blocked Content Detected",
    description: "Alert when inappropriate content is accessed",
    type: "blocked_content",
    child: "all",
    enabled: true,
  },
  {
    id: "2",
    title: "Screen Time Limit Reached",
    description: "Alert when daily screen time limit is exceeded",
    type: "screen_time",
    child: "all",
    enabled: true,
    threshold: "2 hours/day",
  },
  {
    id: "3",
    title: "Suspicious Activity",
    description: "Alert for unusual device activity or unlock attempts",
    type: "suspicious",
    child: "all",
    enabled: true,
  },
  {
    id: "4",
    title: "Device Offline",
    description: "Alert when monitored device goes offline",
    type: "device_activity",
    child: "all",
    enabled: false,
  },
];

export default function AlertsPage() {
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState<Alert[]>(defaultAlerts);
  const [selectedChild, setSelectedChild] = useState<string>("all");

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

  const toggleAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === id ? { ...alert, enabled: !alert.enabled } : alert
      )
    );
  };

  const filteredAlerts = alerts.filter((alert) =>
    selectedChild === "all" || alert.child === selectedChild || alert.child === "all"
  );

  const getAlertIcon = (type: string) => {
    switch (type) {
      case "blocked_content":
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case "screen_time":
        return <Clock className="h-5 w-5 text-orange-500" />;
      case "device_activity":
        return <Smartphone className="h-5 w-5 text-blue-500" />;
      case "suspicious":
        return <AlertCircle className="h-5 w-5 text-purple-500" />;
      default:
        return <Bell className="h-5 w-5" />;
    }
  };

  if (loading) return (
    <div className="space-y-8">
      <div className="h-10 bg-muted animate-pulse rounded" />
      <div className="space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="h-24 animate-pulse bg-muted" />
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Alerts & Notifications</h1>
          <p className="text-muted-foreground">Configure alerts for activities and events across your children's devices.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-green-100">
                <Bell className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Active Alerts</p>
                <p className="text-2xl font-bold">{alerts.filter((a) => a.enabled).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-gray-100">
                <Bell className="h-6 w-6 text-gray-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Inactive Alerts</p>
                <p className="text-2xl font-bold">{alerts.filter((a) => !a.enabled).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-blue-100">
                <Smartphone className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Linked Devices</p>
                <p className="text-2xl font-bold">{children.filter((c) => true).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-purple-100">
                <AlertCircle className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase">Pending Alerts</p>
                <p className="text-2xl font-bold">0</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Filter by Child</label>
          <Select value={selectedChild} onValueChange={setSelectedChild}>
            <SelectTrigger>
              <SelectValue />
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
        </div>

        <div className="space-y-3">
          {filteredAlerts.map((alert) => (
            <Card key={alert.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="mt-1">{getAlertIcon(alert.type)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold">{alert.title}</p>
                        <Badge variant={alert.enabled ? "default" : "outline"}>
                          {alert.enabled ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                      {alert.threshold && (
                        <p className="text-xs text-muted-foreground">
                          <span className="font-medium">Threshold:</span> {alert.threshold}
                        </p>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleAlert(alert.id)}
                    className="ml-4"
                  >
                    <Toggle2 className={`h-5 w-5 ${alert.enabled ? "text-green-600" : "text-gray-400"}`} />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
              <span className="text-sm">Send email notifications</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
              <span className="text-sm">Send push notifications</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded" />
              <span className="text-sm">Send SMS alerts (premium)</span>
            </label>
          </div>
          <Button className="w-full">Save Preferences</Button>
        </CardContent>
      </Card>
    </div>
  );
}
