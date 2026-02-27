"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { doc, onSnapshot, updateDoc, arrayUnion, arrayRemove, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Smartphone, Globe, Shield, Activity, ArrowLeft, Copy, Globe2, Trash2, ShieldAlert, CheckCircle2, Wand2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { generateChildProfilePolicy } from "@/ai/flows/child-profile-policy-generator-flow";

export default function ChildDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [child, setChild] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [newWebsite, setNewWebsite] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!auth.currentUser || !id) return;

    const unsub = onSnapshot(doc(db, `parents/${auth.currentUser.uid}/children/${id}`), (snapshot) => {
      if (snapshot.exists()) {
        setChild({ id: snapshot.id, ...snapshot.data() });
      }
      setLoading(false);
    });

    return () => unsub();
  }, [id]);

  const toggleAppBlock = async (packageName: string, isBlocked: boolean) => {
    if (!auth.currentUser) return;
    const ref = doc(db, `parents/${auth.currentUser.uid}/children/${id}`);
    try {
      await updateDoc(ref, {
        blockedApps: isBlocked ? arrayUnion(packageName) : arrayRemove(packageName)
      });
      toast({ title: isBlocked ? "App Blocked" : "App Unblocked", description: `${packageName} status updated.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  const addWebsite = async () => {
    if (!newWebsite || !auth.currentUser) return;
    const ref = doc(db, `parents/${auth.currentUser.uid}/children/${id}`);
    try {
      await updateDoc(ref, { blockedWebsites: arrayUnion(newWebsite) });
      setNewWebsite("");
      toast({ title: "Website Added", description: `${newWebsite} is now blocked.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  const removeWebsite = async (website: string) => {
    if (!auth.currentUser) return;
    const ref = doc(db, `parents/${auth.currentUser.uid}/children/${id}`);
    try {
      await updateDoc(ref, { blockedWebsites: arrayRemove(website) });
      toast({ title: "Website Removed", description: `${website} is no longer blocked.` });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  const toggleStorageRestriction = async (val: boolean) => {
    if (!auth.currentUser) return;
    const ref = doc(db, `parents/${auth.currentUser.uid}/children/${id}`);
    try {
      await updateDoc(ref, { storageRestricted: val });
      toast({ title: "Settings Updated", description: "Storage restriction changed." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: e.message });
    }
  };

  const generateAiPolicy = async () => {
    if (!child?.ageGroup) return;
    setAiLoading(true);
    try {
      const result = await generateChildProfilePolicy({ ageGroup: child.ageGroup as any });
      // In a real app, we might show these as suggestions first.
      // Here, we just toast the top recommendation categories as a demonstration.
      const categories = result.recommendations.map(r => r.category).join(", ");
      toast({ 
        title: "AI Policy Recommendations", 
        description: `Suggested categories for ${child.ageGroup} year olds: ${categories}` 
      });
    } catch (e: any) {
      toast({ variant: "destructive", title: "AI Error", description: "Failed to generate recommendations." });
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!child) return <div>Profile not found.</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold font-headline">{child.name}</h1>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            <Shield className="h-3 w-3" />
            Age Group: {child.ageGroup}
          </p>
        </div>
        <div className="ml-auto flex gap-2">
           <Button variant="secondary" size="sm" className="flex items-center gap-2" onClick={generateAiPolicy} disabled={aiLoading}>
            <Wand2 className="h-4 w-4" />
            {aiLoading ? "Thinking..." : "AI Suggestion"}
           </Button>
           {child.linkedAt ? (
             <Badge className="bg-green-100 text-green-700 hover:bg-green-100 flex items-center gap-1">
               <CheckCircle2 className="h-3 w-3" /> Linked
             </Badge>
           ) : (
             <Badge variant="outline" className="text-orange-600 border-orange-200">Pending Link</Badge>
           )}
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="bg-card border p-1 rounded-xl w-full sm:w-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="apps">Apps</TabsTrigger>
          <TabsTrigger value="websites">Websites</TabsTrigger>
          <TabsTrigger value="restrictions">Restrictions</TabsTrigger>
          <TabsTrigger value="device">Device Link</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Smartphone className="h-4 w-4 text-primary" /> Device Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <p className="text-2xl font-bold">{child.linkedAt ? "Linked" : "Disconnected"}</p>
                  <p className="text-xs text-muted-foreground">
                    {child.linkedAt ? `Last active: ${child.linkedAt.toDate().toLocaleDateString()}` : "Ready for setup"}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-primary" /> Active Blocks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <p className="text-2xl font-bold">{(child.blockedApps?.length || 0) + (child.blockedWebsites?.length || 0)}</p>
                  <p className="text-xs text-muted-foreground">Across apps and websites</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" /> Installed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <p className="text-2xl font-bold">{child.installedApps?.length || 0}</p>
                  <p className="text-xs text-muted-foreground">Applications discovered</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="apps" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Installed Applications</CardTitle>
              <CardDescription>Real-time list of apps from the device. Toggle to block access.</CardDescription>
            </CardHeader>
            <CardContent>
              {(!child.installedApps || child.installedApps.length === 0) ? (
                <div className="py-20 text-center text-muted-foreground border-2 border-dashed rounded-lg">
                  <Smartphone className="h-10 w-10 mx-auto mb-2 opacity-20" />
                  <p>No applications reported yet. Ensure the device is linked and online.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>App Name</TableHead>
                      <TableHead className="hidden md:table-cell">Package</TableHead>
                      <TableHead className="text-right">Blocked</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {child.installedApps.map((app: any) => (
                      <TableRow key={app.packageName}>
                        <TableCell className="font-medium">{app.name}</TableCell>
                        <TableCell className="text-xs text-muted-foreground hidden md:table-cell">{app.packageName}</TableCell>
                        <TableCell className="text-right">
                          <Switch 
                            checked={child.blockedApps?.includes(app.packageName)}
                            onCheckedChange={(val) => toggleAppBlock(app.packageName, val)}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="websites" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Blocked Websites</CardTitle>
              <CardDescription>Add specific domains that you want to prevent from being accessed.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input 
                  placeholder="e.g. facebook.com" 
                  value={newWebsite}
                  onChange={(e) => setNewWebsite(e.target.value)}
                />
                <Button onClick={addWebsite}>Add Domain</Button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {child.blockedWebsites?.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">No websites blocked yet.</p>
                ) : (
                  child.blockedWebsites?.map((site: string) => (
                    <Badge key={site} variant="secondary" className="pl-3 pr-2 py-1.5 gap-2 text-sm">
                      <Globe2 className="h-3 w-3" />
                      {site}
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-4 w-4 p-0 hover:bg-transparent text-muted-foreground hover:text-destructive"
                        onClick={() => removeWebsite(site)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="restrictions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Device Restrictions</CardTitle>
              <CardDescription>Configure specific system-level restrictions for this device.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border rounded-xl hover:bg-accent/5 transition-colors">
                <div className="space-y-0.5">
                  <p className="font-medium">Restrict File Manager Apps</p>
                  <p className="text-sm text-muted-foreground">Prevents access to the device file system and storage managers.</p>
                </div>
                <Switch 
                  checked={child.storageRestricted}
                  onCheckedChange={toggleStorageRestriction}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="device" className="space-y-4">
          <Card className="border-primary/20">
            <CardHeader>
              <CardTitle>Device Setup</CardTitle>
              <CardDescription>Use this unique ID to link the child's Android device to this profile.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-6 py-8">
              <div className="p-4 bg-white border-2 border-primary rounded-2xl shadow-lg">
                <div className="w-48 h-48 bg-muted flex items-center justify-center border-4 border-dashed border-primary/20 relative overflow-hidden group">
                  <div className="absolute inset-0 grid grid-cols-4 grid-rows-4 opacity-10">
                    {Array.from({ length: 16 }).map((_, i) => (
                      <div key={i} className={`bg-primary ${i % 3 === 0 ? 'opacity-100' : 'opacity-0'}`} />
                    ))}
                  </div>
                  <div className="flex flex-col items-center gap-2 z-10">
                    <Smartphone className="h-12 w-12 text-primary animate-pulse" />
                    <span className="text-[10px] font-bold text-primary uppercase tracking-widest">QR CODE</span>
                  </div>
                </div>
              </div>
              <div className="w-full max-w-sm space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Profile Link ID</label>
                  <div className="flex gap-2">
                    <Input readOnly value={child.id} className="font-mono bg-muted text-center text-lg" />
                    <Button variant="outline" size="icon" onClick={() => {
                      navigator.clipboard.writeText(child.id);
                      toast({ title: "Copied", description: "Child ID copied to clipboard" });
                    }}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-primary/5 text-sm text-primary-foreground/90 space-y-2 border border-primary/10">
                  <p className="font-semibold text-primary">Instructions:</p>
                  <ol className="list-decimal list-inside space-y-1 text-xs text-muted-foreground">
                    <li>Download ParentWatch Child App on Android</li>
                    <li>Open app and select "Setup Device"</li>
                    <li>Scan the QR code above or enter the ID manually</li>
                  </ol>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}