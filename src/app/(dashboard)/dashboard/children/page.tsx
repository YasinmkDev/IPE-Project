"use client";

import { useEffect, useState } from "react";
import { collection, query, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Plus, Baby, AlertCircle, ArrowRight, Shield, Globe } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { addDoc, serverTimestamp, setDoc, doc } from "firebase/firestore";

type ChildProfile = {
  id: string;
  name: string;
  ageGroup: string;
  linkedAt: any;
  blockedApps?: string[];
  blockedWebsites?: string[];
};

export default function ChildrenPage() {
  const [children, setChildren] = useState<ChildProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newChildName, setNewChildName] = useState("");
  const [newChildAge, setNewChildAge] = useState("");
  const { toast } = useToast();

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

  const handleAddChild = async () => {
    if (!newChildName || !newChildAge || !auth.currentUser) return;

    try {
      const parentId = auth.currentUser.uid;
      const childData = {
        name: newChildName,
        ageGroup: newChildAge,
        blockedApps: [],
        blockedWebsites: [],
        storageRestricted: false,
        installedApps: [],
        createdAt: serverTimestamp(),
        linkedAt: null,
      };

      const docRef = await addDoc(collection(db, `parents/${parentId}/children`), childData);
      
      await setDoc(doc(db, "childLinks", docRef.id), {
        parentId,
        childName: newChildName,
        createdAt: serverTimestamp(),
      });

      toast({ title: "Success", description: "Child profile created successfully." });
      setNewChildName("");
      setNewChildAge("");
      setIsAdding(false);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">My Children</h1>
          <p className="text-muted-foreground">Manage child profiles and access their devices.</p>
        </div>
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2 shadow-lg hover:scale-105 transition-transform">
              <Plus className="h-5 w-5" />
              Add Child Profile
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-headline">Add Child Profile</DialogTitle>
              <DialogDescription>Create a profile to start managing restrictions and safety.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium">Child's Name</label>
                <Input placeholder="e.g. Ali" value={newChildName} onChange={(e) => setNewChildName(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-medium">Age Group</label>
                <Select onValueChange={setNewChildAge}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select age group" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0-6">0 - 6 years</SelectItem>
                    <SelectItem value="7-12">7 - 12 years</SelectItem>
                    <SelectItem value="13+">13+ years</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddChild} className="w-full">Create Profile</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <Card key={i} className="h-48 animate-pulse bg-muted" />
          ))}
        </div>
      ) : children.length === 0 ? (
        <Card className="py-12 text-center border-2 border-dashed">
          <CardContent className="flex flex-col items-center justify-center gap-4">
            <div className="p-4 bg-primary/10 rounded-full">
              <AlertCircle className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="text-lg font-semibold mb-1">No profiles yet</p>
              <p className="text-sm text-muted-foreground">Add your first child to get started with monitoring.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {children.map((child) => (
            <Link key={child.id} href={`/dashboard/children/${child.id}`}>
              <Card className="hover:border-primary/50 hover:shadow-lg transition-all group cursor-pointer h-full relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-125 transition-transform" />
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <div className="p-3 rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">
                      <Baby className="h-6 w-6" />
                    </div>
                    {child.linkedAt ? (
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Linked</Badge>
                    ) : (
                      <Badge variant="outline" className="text-orange-600 border-orange-200">Pending</Badge>
                    )}
                  </div>
                  <CardTitle className="text-xl">{child.name}</CardTitle>
                  <CardDescription>Age Group: {child.ageGroup}</CardDescription>
                </CardHeader>
                <CardFooter className="grid grid-cols-2 gap-4 border-t pt-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <span>{child.blockedApps?.length || 0} Apps</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <span>{child.blockedWebsites?.length || 0} Sites</span>
                  </div>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
