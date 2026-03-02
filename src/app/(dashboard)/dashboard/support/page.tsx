"use client";

import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { HelpCircle, Mail, MessageSquare, BookOpen, Play, Send, AlertCircle } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export default function SupportPage() {
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setEmail("");
      setSubject("");
      setMessage("");
      setSubmitted(false);
    }, 3000);
  };

  const faqItems = [
    {
      category: "Getting Started",
      items: [
        {
          q: "How do I add a child profile?",
          a: "Go to 'My Children' from the sidebar, click 'Add Child Profile', enter their name and age group, then click 'Create Profile'.",
        },
        {
          q: "How can I link a device to monitor?",
          a: "After creating a child profile, navigate to their profile page and follow the device linking instructions. You'll need to install the ParentWatch app on the child's device.",
        },
        {
          q: "What devices are supported?",
          a: "ParentWatch supports iOS (11+), Android (6+), and Windows (10+). Mac support is coming soon.",
        },
      ],
    },
    {
      category: "App Management",
      items: [
        {
          q: "How do I block an app?",
          a: "Go to 'App Management' and click 'Block App'. Select the child and app, then set your restrictions.",
        },
        {
          q: "Can I block apps selectively by time?",
          a: "Yes, with Premium. You can set schedule-based app blocking (e.g., block YouTube only after 9 PM).",
        },
        {
          q: "What happens when an app is blocked?",
          a: "The app becomes unavailable to launch. For some apps, you can configure bypass options with a PIN.",
        },
      ],
    },
    {
      category: "Website Blocking",
      items: [
        {
          q: "How often is the website blocklist updated?",
          a: "Our database is updated daily with new malicious and inappropriate sites. You can also add custom websites.",
        },
        {
          q: "Can children bypass website blocks?",
          a: "Our VPN protection prevents bypass attempts. Parents can review any bypass attempts in the activity logs.",
        },
        {
          q: "Does blocking work with all browsers?",
          a: "Yes, it works across all browsers on the device including Safari, Chrome, Firefox, and Edge.",
        },
      ],
    },
    {
      category: "Reports & Monitoring",
      items: [
        {
          q: "How detailed are the activity reports?",
          a: "Reports show detailed logs of blocked/allowed events, content categories, time of day, and device information.",
        },
        {
          q: "Can I export reports?",
          a: "Yes, you can export reports as PDF or CSV from the Reports page.",
        },
        {
          q: "How far back can I view history?",
          a: "Premium accounts can view up to 2 years of history. Standard accounts can view 30 days.",
        },
      ],
    },
  ];

  const videoTutorials = [
    {
      title: "Getting Started with ParentWatch",
      duration: "5:32",
      views: "12.5K",
    },
    {
      title: "Setting Up App Restrictions",
      duration: "8:15",
      views: "8.3K",
    },
    {
      title: "Understanding Activity Reports",
      duration: "6:42",
      views: "5.1K",
    },
    {
      title: "Advanced Filtering & Alerts",
      duration: "10:28",
      views: "3.8K",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold font-headline">Help & Support</h1>
        <p className="text-muted-foreground">Get help with ParentWatch and learn how to use all features.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="text-center p-6 cursor-pointer hover:shadow-lg transition-shadow">
          <div className="flex justify-center mb-3">
            <div className="p-3 rounded-lg bg-blue-100">
              <BookOpen className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <h3 className="font-semibold mb-1">Documentation</h3>
          <p className="text-sm text-muted-foreground mb-3">Read our complete guides and docs</p>
          <Button variant="outline" size="sm">Browse Docs</Button>
        </Card>

        <Card className="text-center p-6 cursor-pointer hover:shadow-lg transition-shadow">
          <div className="flex justify-center mb-3">
            <div className="p-3 rounded-lg bg-green-100">
              <Play className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <h3 className="font-semibold mb-1">Video Tutorials</h3>
          <p className="text-sm text-muted-foreground mb-3">Watch step-by-step video guides</p>
          <Button variant="outline" size="sm">Watch Videos</Button>
        </Card>

        <Card className="text-center p-6 cursor-pointer hover:shadow-lg transition-shadow">
          <div className="flex justify-center mb-3">
            <div className="p-3 rounded-lg bg-purple-100">
              <MessageSquare className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <h3 className="font-semibold mb-1">Contact Support</h3>
          <p className="text-sm text-muted-foreground mb-3">Chat with our support team</p>
          <Button variant="outline" size="sm">Live Chat</Button>
        </Card>
      </div>

      <Tabs defaultValue="faq" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="faq">FAQ</TabsTrigger>
          <TabsTrigger value="videos">Tutorials</TabsTrigger>
          <TabsTrigger value="contact">Contact Us</TabsTrigger>
        </TabsList>

        <TabsContent value="faq" className="space-y-6">
          {faqItems.map((category, idx) => (
            <div key={idx} className="space-y-4">
              <h3 className="text-lg font-bold">{category.category}</h3>
              <div className="space-y-3">
                {category.items.map((item, itemIdx) => (
                  <Card key={itemIdx} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <details className="cursor-pointer">
                        <summary className="font-medium text-sm flex items-start gap-2">
                          <span className="mt-0.5">Q:</span>
                          <span>{item.q}</span>
                        </summary>
                        <p className="text-sm text-muted-foreground mt-3 ml-6">
                          <span className="font-medium text-foreground block mb-1">A:</span>
                          {item.a}
                        </p>
                      </details>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Separator className="my-6" />
            </div>
          ))}
        </TabsContent>

        <TabsContent value="videos" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {videoTutorials.map((video, idx) => (
              <Card
                key={idx}
                className="cursor-pointer hover:shadow-lg transition-shadow overflow-hidden group"
              >
                <div className="aspect-video bg-gray-900 flex items-center justify-center relative">
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors flex items-center justify-center">
                    <Play className="h-12 w-12 text-white" />
                  </div>
                </div>
                <CardContent className="p-4">
                  <p className="font-semibold text-sm mb-2">{video.title}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{video.duration}</span>
                    <span>{video.views} views</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="contact" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Contact Support
              </CardTitle>
              <CardDescription>Send us a message and we'll get back to you soon</CardDescription>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="flex flex-col items-center justify-center py-8 text-center gap-3">
                  <div className="p-3 rounded-full bg-green-100">
                    <HelpCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold">Thank you for reaching out!</h3>
                  <p className="text-sm text-muted-foreground">We'll get back to you within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email Address</label>
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Category</label>
                    <Select defaultValue="general">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General Question</SelectItem>
                        <SelectItem value="bug">Report a Bug</SelectItem>
                        <SelectItem value="feature">Feature Request</SelectItem>
                        <SelectItem value="billing">Billing Issue</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Subject</label>
                    <Input
                      placeholder="What can we help you with?"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Message</label>
                    <textarea
                      placeholder="Please provide as much detail as possible..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                      className="w-full p-3 rounded-lg border border-input bg-background min-h-[150px] resize-none"
                    />
                  </div>

                  <Button type="submit" className="w-full flex items-center justify-center gap-2">
                    <Send className="h-4 w-4" />
                    Send Message
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-blue-600" />
                  Live Chat
                </h4>
                <p className="text-sm text-muted-foreground mb-3">Chat with our team in real-time</p>
                <p className="text-xs text-muted-foreground mb-4">Mon-Fri, 9 AM - 6 PM UTC</p>
                <Button variant="outline" size="sm">Start Chat</Button>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Mail className="h-5 w-5 text-green-600" />
                  Email Support
                </h4>
                <p className="text-sm text-muted-foreground mb-3">Email our support team</p>
                <p className="text-xs text-muted-foreground mb-4">Response within 24 hours</p>
                <Button variant="outline" size="sm">Email Us</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-sm mb-1">Need immediate help?</h4>
              <p className="text-sm text-muted-foreground">Our support team is available 24/7 via live chat for urgent issues. For less time-sensitive inquiries, email us and we'll respond within 24 hours.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
