"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarMenuSub, SidebarMenuSubItem } from "@/components/ui/sidebar";
import { 
  Shield, LayoutDashboard, Baby, Settings, LogOut, ChevronRight, Users, Smartphone, 
  Globe, TrendingUp, Activity, AlertCircle, Key, HelpCircle, Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type MenuSection = {
  label: string;
  items: MenuItemType[];
};

type MenuItemType = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};

const menuSections: MenuSection[] = [
  {
    label: "PRIMARY",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "FAMILY MANAGEMENT",
    items: [
      { label: "My Children", href: "/dashboard/children", icon: Baby },
      { label: "Child Profiles", href: "/dashboard/children", icon: Users },
      { label: "Permissions", href: "/dashboard/permissions", icon: Shield },
    ],
  },
  {
    label: "APP & WEB MANAGEMENT",
    items: [
      { label: "App Management", href: "/dashboard/app-management", icon: Smartphone },
      { label: "Website Blocking", href: "/dashboard/website-blocking", icon: Globe },
    ],
  },
  {
    label: "INSIGHTS & MONITORING",
    items: [
      { label: "Reports", href: "/dashboard/reports", icon: TrendingUp },
      { label: "Activity Logs", href: "/dashboard/activity", icon: Activity },
      { label: "Alerts", href: "/dashboard/alerts", icon: AlertCircle },
    ],
  },
  {
    label: "SYSTEM",
    items: [
      { label: "Roles & Access", href: "/dashboard/roles", icon: Key },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
      { label: "Support", href: "/dashboard/support", icon: HelpCircle },
    ],
  },
];

const breadcrumbMap: Record<string, { title: string; icon: React.ComponentType<{ className?: string }> }> = {
  "/dashboard": { title: "Dashboard", icon: LayoutDashboard },
  "/dashboard/children": { title: "My Children", icon: Baby },
  "/dashboard/app-management": { title: "App Management", icon: Smartphone },
  "/dashboard/website-blocking": { title: "Website Blocking", icon: Globe },
  "/dashboard/reports": { title: "Reports", icon: TrendingUp },
  "/dashboard/activity": { title: "Activity Logs", icon: Activity },
  "/dashboard/alerts": { title: "Alerts", icon: AlertCircle },
  "/dashboard/settings": { title: "Settings", icon: Settings },
  "/dashboard/permissions": { title: "Permissions", icon: Shield },
  "/dashboard/roles": { title: "Roles & Access", icon: Key },
  "/dashboard/support": { title: "Support", icon: HelpCircle },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        router.push("/login");
      } else {
        setUser(currentUser);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [router]);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname.startsWith(href);
  };

  const getCurrentBreadcrumb = () => {
    // Check for exact match first
    if (breadcrumbMap[pathname]) {
      return breadcrumbMap[pathname];
    }
    
    // Check for parent routes (e.g., /dashboard/children/123)
    for (const [path, breadcrumb] of Object.entries(breadcrumbMap)) {
      if (pathname.startsWith(path) && path !== "/dashboard") {
        return breadcrumb;
      }
    }
    
    return breadcrumbMap["/dashboard"];
  };

  const currentBreadcrumb = getCurrentBreadcrumb();
  const BreadcrumbIcon = currentBreadcrumb.icon;

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar className="border-r border-border bg-card">
          <SidebarHeader className="p-4">
            <div className="flex items-center gap-3 px-2 py-3">
              <div className="bg-primary p-2 rounded-lg">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold font-headline leading-tight">ParentWatch</h1>
                <p className="text-xs text-muted-foreground">Intelligent Safety</p>
              </div>
            </div>
          </SidebarHeader>
          <Separator />
          <SidebarContent className="p-2">
            {menuSections.map((section) => (
              <div key={section.label} className="mb-6">
                <p className="px-4 py-2 text-xs font-bold text-muted-foreground uppercase tracking-wider">{section.label}</p>
                <SidebarMenu>
                  {section.items.map((item) => {
                    const IconComponent = item.icon;
                    const active = isActive(item.href);
                    return (
                      <SidebarMenuItem key={item.href}>
                        <SidebarMenuButton 
                          asChild 
                          isActive={active}
                          className={`${
                            active 
                              ? "bg-primary/10 text-primary" 
                              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                          } transition-all rounded-md`}
                        >
                          <a href={item.href} className="flex items-center gap-3 p-3">
                            <IconComponent className="h-5 w-5" />
                            <span className="font-medium text-sm">{item.label}</span>
                          </a>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </div>
            ))}
          </SidebarContent>
          <SidebarFooter className="p-4 mt-auto">
            <div className="flex items-center gap-3 px-2 mb-4">
              <Avatar className="h-10 w-10 border-2 border-primary/20">
                <AvatarImage src={`https://picsum.photos/seed/${user?.uid}/40/40`} />
                <AvatarFallback>{user?.email?.[0].toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium truncate">{user?.email}</p>
                <p className="text-xs text-muted-foreground">Premium Parent</p>
              </div>
            </div>
            <Button variant="outline" className="w-full flex items-center gap-2" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col overflow-hidden">
          <header className="h-16 border-b bg-card px-6 flex items-center justify-between sticky top-0 z-10">
            <div className="flex items-center gap-2 text-sm">
              <BreadcrumbIcon className="h-4 w-4 text-muted-foreground" />
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium text-foreground">{currentBreadcrumb.title}</span>
            </div>
            <div className="flex items-center gap-4">
              <Button size="sm" variant="ghost" asChild>
                <a href="/dashboard/support">Help</a>
              </Button>
            </div>
          </header>
          <div className="flex-1 overflow-y-auto p-6 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
