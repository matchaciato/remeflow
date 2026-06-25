"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../utils/supabase/client";

interface UserProfile {
  email: string;
  name: string;
  role: "admin" | "sponsor" | "user";
}

interface PurchasedTemplate {
  id: string;
  templateId: string;
  name: string;
  category: string;
  status: "active" | "pending" | "failed";
  date: string;
  downloadUrl: string;
}

interface Sponsor {
  id: string;
  user_id: string;
  company_name: string;
  website_url: string;
  email: string;
  tier: string;
  logo_url: string | null;
  status: string;
  amount: number;
  payment_intent_id?: string | null;
  created_at: string;
}

interface AdminPurchase {
  id: string;
  template_id: string;
  status: string;
  amount: number;
  created_at: string;
  profiles: {
    full_name: string | null;
  } | null;
  templates: {
    name: string;
  } | null;
}

interface AdminUser {
  id: string;
  full_name: string | null;
  role: "admin" | "sponsor" | "user";
  updated_at: string;
}

interface BlogPost {
  id: string;
  title: string;
  summary: string;
  content: string;
  image_url: string;
  category: string;
  author: string;
  published_at: string;
}

interface TemplateItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string | null;
  image_url: string | null;
  features: string[];
  demo_url: string;
  created_at: string;
}

interface DBPurchaseItem {
  id: string;
  template_id: string;
  status: string;
  amount: number;
  created_at: string;
  templates: {
    name: string;
    category: string;
  } | null;
}

const templatesSampleFallback: PurchasedTemplate[] = [
  {
    id: "fallback-1",
    templateId: "kopi-nusantara",
    name: "Kopi Nusantara - Landing Page",
    category: "Kuliner",
    status: "active",
    date: "2026-06-12",
    downloadUrl: "#",
  },
  {
    id: "fallback-2",
    templateId: "butik-cantik",
    name: "Butik Cantik - E-Commerce",
    category: "Fashion",
    status: "pending",
    date: "2026-06-13",
    downloadUrl: "#",
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();
  
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // States for dynamic data
  const [myTemplates, setMyTemplates] = useState<PurchasedTemplate[]>([]);
  const [mySponsorships, setMySponsorships] = useState<Sponsor[]>([]);
  
  // Admin states
  const [allPurchases, setAllPurchases] = useState<AdminPurchase[]>([]);
  const [allSponsors, setAllSponsors] = useState<Sponsor[]>([]);
  const [allPosts, setAllPosts] = useState<BlogPost[]>([]);
  const [allUsers, setAllUsers] = useState<AdminUser[]>([]);
  const [allTemplates, setAllTemplates] = useState<TemplateItem[]>([]);

  // Date filter for financial stats
  const [startDate, setStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split("T")[0];
  });
  const [endDate, setEndDate] = useState<string>(() => new Date().toISOString().split("T")[0]);

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // Sponsor tracking statistics
  const [sponsorTracking, setSponsorTracking] = useState<any[]>([]);

  // File uploads
  const [templateZipFile, setTemplateZipFile] = useState<File | null>(null);
  const [templateBannerFile, setTemplateBannerFile] = useState<File | null>(null);
  const [sponsorLogoFile, setSponsorLogoFile] = useState<File | null>(null);

  // Blog editor variables
  const [blogPreviewMode, setBlogPreviewMode] = useState<boolean>(false);

  // Success alert states
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Admin blog form states
  const [showBlogForm, setShowBlogForm] = useState(false);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [blogId, setBlogId] = useState("");
  const [blogTitle, setBlogTitle] = useState("");
  const [blogSummary, setBlogSummary] = useState("");
  const [blogContent, setBlogContent] = useState("");
  const [blogImage, setBlogImage] = useState("📰");
  const [blogCategory, setBlogCategory] = useState("Bisnis");
  const [blogAuthor, setBlogAuthor] = useState("Admin");

  // Admin template form states
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TemplateItem | null>(null);
  const [tId, setTId] = useState("");
  const [tName, setTName] = useState("");
  const [tCategory, setTCategory] = useState("Kuliner");
  const [tPrice, setTPrice] = useState(0);
  const [tDescription, setTDescription] = useState("");
  const [tImageUrl, setTImageUrl] = useState("☕");
  const [tFeatures, setTFeatures] = useState("");
  const [tDemoUrl, setTDemoUrl] = useState("#");

  // Sponsor edit states
  const [editingSponsor, setEditingSponsor] = useState<Sponsor | null>(null);
  const [editCompanyName, setEditCompanyName] = useState("");
  const [editWebsiteUrl, setEditWebsiteUrl] = useState("");
  const [editEmail, setEditEmail] = useState("");

  const fetchUserData = async () => {
    try {
      const {
        data: { user: supabaseUser },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !supabaseUser) {
        router.push("/login");
        return;
      }

      // Fetch profile to verify role
      const { data: profileData } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", supabaseUser.id)
        .single();

      let userRole = (profileData?.role as "admin" | "sponsor" | "user") || "user";
      
      // Fallback developer fail-safe
      if (supabaseUser.email === "admin@remeflow.com") {
        userRole = "admin";
      } else if (supabaseUser.email === "sponsor@remeflow.com") {
        userRole = "sponsor";
      }

      const fullName = profileData?.full_name || supabaseUser.user_metadata?.full_name || supabaseUser.email?.split("@")[0] || "User";

      setUser({
        email: supabaseUser.email || "",
        name: fullName,
        role: userRole,
      });

      // Determine default active tab if not set
      if (!activeTab) {
        if (userRole === "admin") {
          setActiveTab("financial");
        } else if (userRole === "sponsor") {
          setActiveTab("my-sponsorship");
        } else {
          setActiveTab("my-templates");
        }
      }

      // 1. Fetch Admin Data
      if (userRole === "admin") {
        try {
          const { data: dbAllPurchases } = await supabase
            .from("purchases")
            .select("id, template_id, status, amount, created_at, profiles(full_name), templates(name)")
            .order("created_at", { ascending: false });
          if (dbAllPurchases) setAllPurchases(dbAllPurchases as unknown as AdminPurchase[]);
        } catch (e) {}

        try {
          const { data: dbAllSponsors } = await supabase
            .from("sponsors")
            .select("*")
            .order("created_at", { ascending: false });
          if (dbAllSponsors) setAllSponsors(dbAllSponsors as unknown as Sponsor[]);
        } catch (e) {}

        try {
          const { data: dbAllPosts } = await supabase
            .from("blog_posts")
            .select("*")
            .order("published_at", { ascending: false });
          if (dbAllPosts) setAllPosts(dbAllPosts as unknown as BlogPost[]);
        } catch (e) {}

        try {
          const { data: dbAllUsers } = await supabase
            .from("profiles")
            .select("id, full_name, role, updated_at")
            .order("updated_at", { ascending: false });
          if (dbAllUsers) setAllUsers(dbAllUsers as unknown as AdminUser[]);
        } catch (e) {}

        try {
          const { data: dbAllTemplates } = await supabase
            .from("templates")
            .select("*")
            .order("created_at", { ascending: false });
          if (dbAllTemplates) setAllTemplates(dbAllTemplates as TemplateItem[]);
        } catch (e) {}

        try {
          const { data: dbAudit } = await supabase
            .from("audit_logs")
            .select("*")
            .order("created_at", { ascending: false });
          if (dbAudit) setAuditLogs(dbAudit);
        } catch (e) {}

        try {
          const { data: dbTrack } = await supabase
            .from("sponsor_tracking")
            .select("*");
          if (dbTrack) setSponsorTracking(dbTrack);
        } catch (e) {}
      }

      // 2. Fetch Sponsor Data
      if (userRole === "sponsor") {
        try {
          const { data: dbMySpons } = await supabase
            .from("sponsors")
            .select("*")
            .eq("user_id", supabaseUser.id)
            .order("created_at", { ascending: false });
          if (dbMySpons) {
            setMySponsorships(dbMySpons as unknown as Sponsor[]);
            const sponsorIds = dbMySpons.map(s => s.id);
            if (sponsorIds.length > 0) {
              const { data: dbTrack } = await supabase
                .from("sponsor_tracking")
                .select("*")
                .in("sponsor_id", sponsorIds);
              if (dbTrack) setSponsorTracking(dbTrack);
            }
          }
        } catch (e) {}
      }

      // 3. Fetch Purchased Templates (for users and sponsors)
      if (userRole === "user" || userRole === "sponsor") {
        try {
          const { data: dbPurchases } = await supabase
            .from("purchases")
            .select("id, template_id, status, amount, created_at, templates(name, category)")
            .eq("user_id", supabaseUser.id);
          if (dbPurchases && dbPurchases.length > 0) {
            const mapped: PurchasedTemplate[] = (dbPurchases as unknown as DBPurchaseItem[]).map((p) => ({
              id: p.id,
              templateId: p.template_id,
              name: p.templates?.name || p.template_id,
              category: p.templates?.category || "Website",
              status: p.status as "active" | "pending" | "failed",
              date: new Date(p.created_at).toLocaleDateString("id-ID"),
              downloadUrl: `/api/download?templateId=${p.template_id}`,
            }));
            setMyTemplates(mapped);
          } else {
            setMyTemplates([]);
          }
        } catch (err) {
          setMyTemplates(templatesSampleFallback);
        }
      }
    } catch (err) {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("sponsorship_success") === "true") {
        setShowSuccessAlert(true);
        setSuccessMessage("Sponsorship Anda berhasil diajukan! Pembayaran berhasil diterima via Stripe.");
      } else if (params.get("session_id")) {
        setShowSuccessAlert(true);
        setSuccessMessage("Pembayaran template website premium Anda berhasil! Status pesanan kini aktif.");
      }
    }
  }, [router, supabase]);

  const writeAuditLog = async (action: string, details: string) => {
    try {
      const { data: { user: supabaseUser } } = await supabase.auth.getUser();
      if (!supabaseUser) return;
      await supabase.from("audit_logs").insert({
        user_id: supabaseUser.id,
        action,
        details
      });
      // Refresh audit logs
      const { data: dbAudit } = await supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false });
      if (dbAudit) setAuditLogs(dbAudit);
    } catch (e) {}
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ role: newRole })
        .eq("id", userId);

      if (error) {
        throw error;
      }

      alert("Role berhasil diperbarui!");
      await writeAuditLog("UPDATE_USER_ROLE", `Mengubah role user ID: ${userId} menjadi ${newRole}`);

      // Refresh user profiles
      const { data: dbAllUsers } = await supabase
        .from("profiles")
        .select("id, full_name, role, updated_at")
        .order("updated_at", { ascending: false });
      if (dbAllUsers) setAllUsers(dbAllUsers as unknown as AdminUser[]);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Terjadi kesalahan";
      alert("Gagal mengubah role: " + errorMessage);
    }
  };

  // Blog creation & modification
  const handleCreateOrUpdateBlogPost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingPost) {
        // Update article
        const { error } = await supabase
          .from("blog_posts")
          .update({
            title: blogTitle,
            summary: blogSummary,
            content: blogContent,
            image_url: blogImage,
            category: blogCategory,
            author: blogAuthor,
          })
          .eq("id", editingPost.id);

        if (error) throw error;
        alert("Artikel blog berhasil diperbarui!");
        await writeAuditLog("UPDATE_BLOG_POST", `Memperbarui artikel ${blogTitle} (ID: ${editingPost.id})`);
      } else {
        // Create article
        const { error } = await supabase
          .from("blog_posts")
          .insert({
            id: blogId,
            title: blogTitle,
            summary: blogSummary,
            content: blogContent,
            image_url: blogImage,
            category: blogCategory,
            author: blogAuthor,
            published_at: new Date().toISOString(),
          });

        if (error) throw error;
        alert("Artikel blog berhasil dibuat!");
        await writeAuditLog("CREATE_BLOG_POST", `Menerbitkan artikel baru ${blogTitle} (ID: ${blogId})`);
      }

      // Reset states
      setBlogId("");
      setBlogTitle("");
      setBlogSummary("");
      setBlogContent("");
      setBlogImage("📰");
      setBlogCategory("Bisnis");
      setBlogAuthor("Admin");
      setShowBlogForm(false);
      setEditingPost(null);

      // Refresh list
      const { data } = await supabase
        .from("blog_posts")
        .select("*")
        .order("published_at", { ascending: false });
      if (data) setAllPosts(data as BlogPost[]);
    } catch (err: any) {
      alert("Gagal menyimpan artikel: " + err.message);
    }
  };

  const handleEditBlogPostClick = (post: BlogPost) => {
    setEditingPost(post);
    setBlogId(post.id);
    setBlogTitle(post.title);
    setBlogSummary(post.summary);
    setBlogContent(post.content);
    setBlogImage(post.image_url || "📰");
    setBlogCategory(post.category);
    setBlogAuthor(post.author);
    setShowBlogForm(true);
  };

  const handleDeleteBlogPost = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus artikel ini?")) return;
    try {
      const { error } = await supabase
        .from("blog_posts")
        .delete()
        .eq("id", id);

      if (error) throw error;
      alert("Artikel blog berhasil dihapus!");
      await writeAuditLog("DELETE_BLOG_POST", `Menghapus artikel ID: ${id}`);
      setAllPosts(allPosts.filter((post) => post.id !== id));
    } catch (err: any) {
      alert("Gagal menghapus artikel: " + err.message);
    }
  };

  // Templates (Products) CRUD
  const handleCreateOrUpdateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    const featuresArray = tFeatures.split(",").map(f => f.trim()).filter(f => f.length > 0);

    let bannerUrl = tImageUrl;
    let fileUrl = "";

    if (editingTemplate) {
      const { data: currentTpl } = await supabase
        .from("templates")
        .select("file_url")
        .eq("id", editingTemplate.id)
        .single();
      if (currentTpl) {
        fileUrl = currentTpl.file_url || "";
      }
    }

    try {
      if (templateBannerFile) {
        const fileExt = templateBannerFile.name.split(".").pop();
        const fileName = `${tId || editingTemplate?.id}-${Math.random()}.${fileExt}`;
        const filePath = `banners/${fileName}`;
        const { error: uploadError } = await supabase.storage
          .from("sponsor-logos")
          .upload(filePath, templateBannerFile);
        if (!uploadError) {
          const { data } = supabase.storage.from("sponsor-logos").getPublicUrl(filePath);
          bannerUrl = data.publicUrl;
        }
      }

      if (templateZipFile) {
        const fileExt = templateZipFile.name.split(".").pop();
        const fileName = `${tId || editingTemplate?.id}-${Math.random()}.${fileExt}`;
        const filePath = `templates/${fileName}`;
        const { error: uploadError } = await supabase.storage
          .from("sponsor-logos")
          .upload(filePath, templateZipFile);
        if (!uploadError) {
          const { data } = supabase.storage.from("sponsor-logos").getPublicUrl(filePath);
          fileUrl = data.publicUrl;
        }
      }

      const templateData = {
        name: tName,
        category: tCategory,
        price: Number(tPrice),
        description: tDescription,
        image_url: bannerUrl,
        features: featuresArray,
        demo_url: tDemoUrl,
        file_url: fileUrl,
      };

      if (editingTemplate) {
        // Update template
        const { error } = await supabase
          .from("templates")
          .update(templateData)
          .eq("id", editingTemplate.id);
        if (error) throw error;
        alert("Template berhasil diperbarui!");
        await writeAuditLog("UPDATE_TEMPLATE", `Memperbarui template ${tName} (ID: ${editingTemplate.id})`);
      } else {
        // Insert new template
        const { error } = await supabase
          .from("templates")
          .insert({
            id: tId,
            ...templateData
          });
        if (error) throw error;
        alert("Template berhasil dibuat!");
        await writeAuditLog("CREATE_TEMPLATE", `Membuat template baru ${tName} (ID: ${tId})`);
      }

      // Reset states
      setTId("");
      setTName("");
      setTCategory("Kuliner");
      setTPrice(0);
      setTDescription("");
      setTImageUrl("☕");
      setTFeatures("");
      setTDemoUrl("#");
      setTemplateZipFile(null);
      setTemplateBannerFile(null);
      setShowTemplateForm(false);
      setEditingTemplate(null);

      // Refresh list
      const { data } = await supabase
        .from("templates")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) setAllTemplates(data as TemplateItem[]);
    } catch (err: any) {
      alert("Gagal menyimpan template: " + err.message);
    }
  };

  const handleEditTemplateClick = (template: TemplateItem) => {
    setEditingTemplate(template);
    setTId(template.id);
    setTName(template.name);
    setTCategory(template.category);
    setTPrice(template.price);
    setTDescription(template.description || "");
    setTImageUrl(template.image_url || "☕");
    setTFeatures(template.features ? template.features.join(", ") : "");
    setTDemoUrl(template.demo_url || "#");
    setShowTemplateForm(true);
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus template ini?")) return;
    try {
      const { error } = await supabase
        .from("templates")
        .delete()
        .eq("id", id);
      if (error) throw error;
      alert("Template berhasil dihapus!");
      await writeAuditLog("DELETE_TEMPLATE", `Menghapus template ID: ${id}`);
      setAllTemplates(allTemplates.filter((t) => t.id !== id));
    } catch (err: any) {
      alert("Gagal menghapus template: " + err.message);
    }
  };

  // Purchases CRUD (Update Status & Delete)
  const handleUpdatePurchaseStatus = async (purchaseId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from("purchases")
        .update({ status: newStatus })
        .eq("id", purchaseId);
      if (error) throw error;
      alert("Status pembelian berhasil diperbarui!");
      await writeAuditLog("UPDATE_PURCHASE_STATUS", `Mengubah status transaksi ${purchaseId} menjadi ${newStatus}`);
      
      // Refresh list
      const { data } = await supabase
        .from("purchases")
        .select("id, template_id, status, amount, created_at, profiles(full_name), templates(name)")
        .order("created_at", { ascending: false });
      if (data) setAllPurchases(data as unknown as AdminPurchase[]);
    } catch (err: any) {
      alert("Gagal memperbarui status pembelian: " + err.message);
    }
  };

  const handleDeletePurchase = async (purchaseId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus transaksi pembelian ini?")) return;
    try {
      const { error } = await supabase
        .from("purchases")
        .delete()
        .eq("id", purchaseId);
      if (error) throw error;
      alert("Transaksi pembelian berhasil dihapus!");
      await writeAuditLog("DELETE_PURCHASE", `Menghapus transaksi pembelian ID: ${purchaseId}`);
      setAllPurchases(allPurchases.filter((p) => p.id !== purchaseId));
    } catch (err: any) {
      alert("Gagal menghapus transaksi: " + err.message);
    }
  };

  // Sponsors CRUD (Update Status & Delete)
  const handleUpdateSponsorStatus = async (sponsorId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from("sponsors")
        .update({ status: newStatus })
        .eq("id", sponsorId);
      if (error) throw error;
      alert("Status sponsorship berhasil diperbarui!");
      await writeAuditLog("UPDATE_SPONSOR_STATUS", `Mengubah status sponsor ${sponsorId} menjadi ${newStatus}`);
      
      // Refresh list
      const { data } = await supabase
        .from("sponsors")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) setAllSponsors(data as unknown as Sponsor[]);
    } catch (err: any) {
      alert("Gagal memperbarui status sponsorship: " + err.message);
    }
  };

  const handleDeleteSponsorStatus = async (sponsorId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus sponsorship ini?")) return;
    try {
      const { error } = await supabase
        .from("sponsors")
        .delete()
        .eq("id", sponsorId);
      if (error) throw error;
      alert("Sponsorship berhasil dihapus!");
      await writeAuditLog("DELETE_SPONSOR", `Menghapus sponsorship ID: ${sponsorId}`);
      setAllSponsors(allSponsors.filter((s) => s.id !== sponsorId));
    } catch (err: any) {
      alert("Gagal menghapus sponsorship: " + err.message);
    }
  };

  // Sponsor updates own profile
  const handleUpdateSponsor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSponsor) return;

    let logoUrl = editingSponsor.logo_url;

    try {
      if (sponsorLogoFile) {
        const fileExt = sponsorLogoFile.name.split(".").pop();
        const fileName = `${editingSponsor.id}-${Math.random()}.${fileExt}`;
        const filePath = `sponsor-logos/${fileName}`;
        const { error: uploadError } = await supabase.storage
          .from("sponsor-logos")
          .upload(filePath, sponsorLogoFile);
        
        if (uploadError) throw new Error("Gagal mengunggah logo baru.");
        
        const { data } = supabase.storage.from("sponsor-logos").getPublicUrl(filePath);
        logoUrl = data.publicUrl;
      }

      const { error } = await supabase
        .from("sponsors")
        .update({
          company_name: editCompanyName,
          website_url: editWebsiteUrl,
          email: editEmail,
          logo_url: logoUrl,
        })
        .eq("id", editingSponsor.id);

      if (error) throw error;

      alert("Identitas sponsor berhasil diperbarui!");
      setEditingSponsor(null);
      setSponsorLogoFile(null);

      // Refresh list
      const {
        data: { user: supabaseUser },
      } = await supabase.auth.getUser();

      if (supabaseUser) {
        const { data: dbMySpons } = await supabase
          .from("sponsors")
          .select("*")
          .eq("user_id", supabaseUser.id)
          .order("created_at", { ascending: false });
        if (dbMySpons) setMySponsorships(dbMySpons as unknown as Sponsor[]);
      }
    } catch (err: any) {
      alert("Gagal memperbarui data sponsor: " + err.message);
    }
  };

  // --- Admin Financial Statistics Calculation ---
  const filteredPurchasesForStats = allPurchases.filter(p => {
    if (p.status !== "active") return false;
    const dateStr = p.created_at.split("T")[0];
    return dateStr >= startDate && dateStr <= endDate;
  });

  const filteredSponsorsForStats = allSponsors.filter(s => {
    if (s.status !== "active") return false;
    const dateStr = s.created_at.split("T")[0];
    return dateStr >= startDate && dateStr <= endDate;
  });

  const totalSalesRevenue = filteredPurchasesForStats.reduce((sum, p) => sum + Number(p.amount), 0);
  const totalSponsorRevenue = filteredSponsorsForStats.reduce((sum, s) => sum + Number(s.amount), 0);
  const totalRevenue = totalSalesRevenue + totalSponsorRevenue;

  // Group daily revenue for chart
  const dailyDataMap: Record<string, { date: string, sales: number, sponsor: number, total: number }> = {};
  
  if (startDate && endDate) {
    let curr = new Date(startDate);
    const end = new Date(endDate);
    // Limit to 60 days to prevent infinite loop or huge charts
    let safetyCount = 0;
    while (curr <= end && safetyCount < 60) {
      const key = curr.toISOString().split("T")[0];
      dailyDataMap[key] = { date: key, sales: 0, sponsor: 0, total: 0 };
      curr.setDate(curr.getDate() + 1);
      safetyCount++;
    }

    filteredPurchasesForStats.forEach(p => {
      const key = p.created_at.split("T")[0];
      if (dailyDataMap[key]) {
        dailyDataMap[key].sales += Number(p.amount);
        dailyDataMap[key].total += Number(p.amount);
      }
    });

    filteredSponsorsForStats.forEach(s => {
      const key = s.created_at.split("T")[0];
      if (dailyDataMap[key]) {
        dailyDataMap[key].sponsor += Number(s.amount);
        dailyDataMap[key].total += Number(s.amount);
      }
    });
  }

  const dailyChartData = Object.values(dailyDataMap).sort((a, b) => a.date.localeCompare(b.date));
  const maxRevenueVal = Math.max(...dailyChartData.map(d => d.total), 1000000);

  // --- Sponsor Statistics Calculation ---
  const sponsorImpressions = sponsorTracking.filter(t => t.action === "impression").length;
  const sponsorClicks = sponsorTracking.filter(t => t.action === "click").length;
  const sponsorCtr = sponsorImpressions > 0 ? (sponsorClicks / sponsorImpressions) * 100 : 0;

  const sponsorLast7Days: { date: string, impressions: number, clicks: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    sponsorLast7Days.push({ date: dateStr, impressions: 0, clicks: 0 });
  }

  sponsorTracking.forEach(t => {
    const dateStr = new Date(t.created_at).toISOString().split("T")[0];
    const dayData = sponsorLast7Days.find(d => d.date === dateStr);
    if (dayData) {
      if (t.action === "impression") dayData.impressions++;
      if (t.action === "click") dayData.clicks++;
    }
  });

  const maxSponsorImp = Math.max(...sponsorLast7Days.map(d => d.impressions), 5);

  // Helpers
  const getUserName = (userId: string) => {
    const match = allUsers.find(u => u.id === userId);
    return match?.full_name || userId;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-sm text-zinc-500 font-medium">Memuat data dasbor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 transition-colors duration-300">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-900/80 sticky top-0 z-45">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-md">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2.5}
                  stroke="currentColor"
                  className="h-4.5 w-4.5 text-white"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z"
                  />
                </svg>
              </div>
              <span className="text-lg font-bold tracking-tight">
                Reme<span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">Flow</span>
              </span>
            </Link>

            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 capitalize text-xs">
                {user?.role === "admin" ? "👑 Admin" : user?.role === "sponsor" ? "🤝 Sponsor" : "👤 User"}
              </span>
              <span className="text-sm text-zinc-600 dark:text-zinc-400 hidden sm:inline font-medium">
                {user?.name}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex h-9 items-center justify-center rounded-xl border border-zinc-300 px-4 text-xs font-bold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-all cursor-pointer"
              >
                Keluar
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {showSuccessAlert && (
          <div className="mb-6 rounded-3xl bg-emerald-50 border border-emerald-200 p-6 dark:bg-emerald-950/40 dark:border-emerald-800 text-emerald-800 dark:text-emerald-400 shadow-sm flex justify-between items-center animate-fade-in">
            <div className="flex items-center gap-3">
              <svg className="h-6 w-6 text-emerald-600 dark:text-emerald-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0-5.523-4.477-10-10-10S2 6.477 2 12s4.477 10 10 10 10-4.477 10-10z" />
              </svg>
              <span className="text-sm font-semibold">{successMessage}</span>
            </div>
            <button onClick={() => setShowSuccessAlert(false)} className="text-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-300 font-bold text-lg leading-none cursor-pointer">×</button>
          </div>
        )}

        <div className="mb-8">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Dashboard RemeFlow</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {user?.role === "admin" 
              ? "Kelola sistem, pantau pembayaran klien, artikel blog, sponsorship, dan hak akses user."
              : user?.role === "sponsor" 
              ? "Kelola sponsorship brand Anda dan lihat status publikasi logo."
              : "Kelola template website premium dan status pesanan jasa UMKM Anda."}
          </p>
        </div>

        {/* User Card */}
        <div className="mb-8 rounded-3xl bg-white border border-zinc-200/80 p-6 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Informasi Akun</h2>
            <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
              <p>Nama: <span className="font-semibold text-zinc-900 dark:text-white">{user?.name}</span></p>
              <p>Email: <span className="font-semibold text-zinc-900 dark:text-white">{user?.email}</span></p>
            </div>
          </div>
          {user?.role !== "admin" && (
            <Link
              href="/templates"
              className="inline-flex items-center rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-bold text-white shadow-md transition-all"
            >
              Beli Template Baru
            </Link>
          )}
        </div>

        {/* Navigation Tabs based on Role */}
        <div className="flex border-b border-zinc-200 dark:border-zinc-800 mb-8 gap-4 overflow-x-auto">
          {user?.role === "admin" && (
            <>
              <button
                onClick={() => setActiveTab("financial")}
                className={`pb-3 text-sm font-bold border-b-2 transition-all px-1 cursor-pointer whitespace-nowrap ${
                  activeTab === "financial"
                    ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350"
                }`}
              >
                Dashboard Finansial
              </button>
              <button
                onClick={() => setActiveTab("purchases")}
                className={`pb-3 text-sm font-bold border-b-2 transition-all px-1 cursor-pointer whitespace-nowrap ${
                  activeTab === "purchases"
                    ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350"
                }`}
              >
                Pembelian Klien
              </button>
              <button
                onClick={() => setActiveTab("templates")}
                className={`pb-3 text-sm font-bold border-b-2 transition-all px-1 cursor-pointer whitespace-nowrap ${
                  activeTab === "templates"
                    ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350"
                }`}
              >
                Kelola Template
              </button>
              <button
                onClick={() => setActiveTab("sponsors")}
                className={`pb-3 text-sm font-bold border-b-2 transition-all px-1 cursor-pointer whitespace-nowrap ${
                  activeTab === "sponsors"
                    ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350"
                }`}
              >
                Sponsorship Masuk
              </button>
              <button
                onClick={() => setActiveTab("blog")}
                className={`pb-3 text-sm font-bold border-b-2 transition-all px-1 cursor-pointer whitespace-nowrap ${
                  activeTab === "blog"
                    ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350"
                }`}
              >
                Artikel Blog
              </button>
              <button
                onClick={() => setActiveTab("users")}
                className={`pb-3 text-sm font-bold border-b-2 transition-all px-1 cursor-pointer whitespace-nowrap ${
                  activeTab === "users"
                    ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350"
                }`}
              >
                Kelola Pengguna
              </button>
              <button
                onClick={() => setActiveTab("audit-log")}
                className={`pb-3 text-sm font-bold border-b-2 transition-all px-1 cursor-pointer whitespace-nowrap ${
                  activeTab === "audit-log"
                    ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350"
                }`}
              >
                Log Audit
              </button>
            </>
          )}

          {user?.role === "sponsor" && (
            <>
              <button
                onClick={() => setActiveTab("my-sponsorship")}
                className={`pb-3 text-sm font-bold border-b-2 transition-all px-1 cursor-pointer whitespace-nowrap ${
                  activeTab === "my-sponsorship"
                    ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350"
                }`}
              >
                Sponsorship Saya
              </button>
              <button
                onClick={() => setActiveTab("my-templates")}
                className={`pb-3 text-sm font-bold border-b-2 transition-all px-1 cursor-pointer whitespace-nowrap ${
                  activeTab === "my-templates"
                    ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350"
                }`}
              >
                Template Saya
              </button>
            </>
          )}

          {user?.role === "user" && (
            <button
              onClick={() => setActiveTab("my-templates")}
              className={`pb-3 text-sm font-bold border-b-2 transition-all px-1 cursor-pointer whitespace-nowrap ${
                activeTab === "my-templates"
                  ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400"
                  : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-350"
              }`}
            >
              Template Saya
            </button>
          )}
        </div>

        {/* Tab Contents */}
        <div className="space-y-6">
          {/* Admin: Financial Dashboard View */}
          {activeTab === "financial" && user?.role === "admin" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h2 className="text-xl font-bold">Dashboard Finansial & Statistik</h2>
                  <p className="text-xs text-zinc-500">Pantau pergerakan transaksi penjualan dan sponsorship secara real-time.</p>
                </div>
                
                {/* Date Filter Form */}
                <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-2xl border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm text-xs font-semibold">
                  <div className="flex items-center gap-1.5">
                    <span className="text-zinc-400">Dari:</span>
                    <input 
                      type="date" 
                      value={startDate} 
                      onChange={(e) => setStartDate(e.target.value)} 
                      className="border border-zinc-300 dark:border-zinc-700 rounded-lg p-1.5 focus:outline-none dark:bg-zinc-800 dark:text-white"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-zinc-400">Sampai:</span>
                    <input 
                      type="date" 
                      value={endDate} 
                      onChange={(e) => setEndDate(e.target.value)} 
                      className="border border-zinc-300 dark:border-zinc-700 rounded-lg p-1.5 focus:outline-none dark:bg-zinc-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wide">Total Pendapatan</span>
                  <p className="text-2xl font-black mt-2 text-zinc-900 dark:text-white">Rp {totalRevenue.toLocaleString("id-ID")}</p>
                  <p className="text-[10px] text-indigo-500 font-bold mt-1">Gabungan Penjualan & Sponsor</p>
                </div>
                <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wide">Penjualan Aset (Template)</span>
                  <p className="text-2xl font-black mt-2 text-emerald-600 dark:text-emerald-400">Rp {totalSalesRevenue.toLocaleString("id-ID")}</p>
                  <p className="text-[10px] text-zinc-500 mt-1">{filteredPurchasesForStats.length} Transaksi Sukses</p>
                </div>
                <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wide">Pendapatan Sponsorship</span>
                  <p className="text-2xl font-black mt-2 text-violet-600 dark:text-violet-400">Rp {totalSponsorRevenue.toLocaleString("id-ID")}</p>
                  <p className="text-[10px] text-zinc-500 mt-1">{filteredSponsorsForStats.length} Sponsor Aktif</p>
                </div>
                <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wide">Konversi Pelanggan</span>
                  <p className="text-2xl font-black mt-2 text-zinc-900 dark:text-white">
                    {allPurchases.length > 0 ? ((filteredPurchasesForStats.length / allPurchases.length) * 100).toFixed(1) : 0}%
                  </p>
                  <p className="text-[10px] text-zinc-500 mt-1">Rasio Transaksi Sukses / Total</p>
                </div>
              </div>

              {/* SVG Income Bar Chart */}
              <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm">
                <h3 className="text-sm font-bold mb-6">Grafik Pendapatan Harian</h3>
                {dailyChartData.length === 0 ? (
                  <p className="text-zinc-500 text-sm py-12 text-center">Silakan pilih rentang tanggal yang valid.</p>
                ) : (
                  <div className="w-full flex flex-col justify-between">
                    <div className="flex-1 flex items-end gap-2 overflow-x-auto pb-4 pt-8 min-h-[250px]">
                      {dailyChartData.map((d, idx) => {
                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center min-w-[32px] group relative">
                            {/* Tooltip */}
                            <div className="absolute bottom-full mb-2 bg-zinc-900 text-white text-[10px] rounded-xl p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-zinc-800">
                              <p className="font-bold border-b border-zinc-800 pb-1 mb-1">{new Date(d.date).toLocaleDateString("id-ID", { dateStyle: "medium" })}</p>
                              <p className="text-emerald-400">Sales: Rp {d.sales.toLocaleString("id-ID")}</p>
                              <p className="text-violet-400">Sponsor: Rp {d.sponsor.toLocaleString("id-ID")}</p>
                              <p className="border-t border-zinc-800 pt-1 mt-1 font-bold text-indigo-400">Total: Rp {d.total.toLocaleString("id-ID")}</p>
                            </div>
                            {/* Stacked Bar Container */}
                            <div className="w-full flex flex-col gap-0.5 justify-end h-40">
                              {d.sponsor > 0 && (
                                <div 
                                  className="w-full bg-gradient-to-t from-violet-600 to-indigo-500 hover:brightness-110 transition-all rounded-sm"
                                  style={{ height: `${(d.sponsor / maxRevenueVal) * 160}px` }}
                                />
                              )}
                              {d.sales > 0 && (
                                <div 
                                  className="w-full bg-gradient-to-t from-emerald-500 to-teal-400 hover:brightness-110 transition-all rounded-sm"
                                  style={{ height: `${(d.sales / maxRevenueVal) * 160}px` }}
                                />
                              )}
                              {d.total === 0 && (
                                <div className="w-full bg-zinc-200 dark:bg-zinc-800 rounded-sm" style={{ height: "4px" }} />
                              )}
                            </div>
                            <span className="text-[9px] text-zinc-400 mt-2 font-semibold rotate-45 origin-top-left whitespace-nowrap translate-x-1 translate-y-1">
                              {new Date(d.date).toLocaleDateString("id-ID", { day: "2-digit", month: "short" })}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    {/* Legend */}
                    <div className="mt-8 pt-6 border-t border-zinc-150 dark:border-zinc-800/60 flex flex-wrap gap-4 text-xs font-semibold text-zinc-500">
                      <div className="flex items-center gap-1.5">
                        <div className="h-3 w-3 rounded-full bg-emerald-500" />
                        <span>Penjualan Aset (Template)</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="h-3 w-3 rounded-full bg-violet-600" />
                        <span>Sponsorship Brand</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Admin: Audit Logs View */}
          {activeTab === "audit-log" && user?.role === "admin" && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-bold">Log Aktivitas Sistem</h2>
                <p className="text-xs text-zinc-500">Catatan riwayat perubahan administratif yang dilakukan oleh admin.</p>
              </div>

              {auditLogs.length === 0 ? (
                <p className="text-zinc-500 text-sm py-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl">Belum ada log aktivitas tercatat.</p>
              ) : (
                <div className="overflow-x-auto rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 text-xs font-bold text-zinc-500 uppercase">
                        <th className="px-6 py-4">Aksi / Event</th>
                        <th className="px-6 py-4">Pelaku (Admin)</th>
                        <th className="px-6 py-4">Rincian Perubahan</th>
                        <th className="px-6 py-4">Tanggal & Waktu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
                      {auditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-zinc-50/40 dark:hover:bg-zinc-800/30">
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold border capitalize ${
                              log.action.includes("DELETE")
                                ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400"
                                : log.action.includes("CREATE")
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400"
                                : "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400"
                            }`}>
                              {log.action.replace(/_/g, " ")}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-semibold text-zinc-900 dark:text-white">
                            {getUserName(log.user_id)}
                          </td>
                          <td className="px-6 py-4 text-zinc-600 dark:text-zinc-400 max-w-sm break-words">{log.details}</td>
                          <td className="px-6 py-4 text-zinc-500 font-mono text-[10px]">
                            {new Date(log.created_at).toLocaleString("id-ID")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Admin: Purchases View */}
          {activeTab === "purchases" && user?.role === "admin" && (
            <div>
              <h2 className="text-xl font-bold mb-4">Daftar Seluruh Pembelian</h2>
              {allPurchases.length === 0 ? (
                <p className="text-zinc-500 text-sm py-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl">Belum ada pembelian dari klien.</p>
              ) : (
                <div className="overflow-x-auto rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 text-xs font-bold text-zinc-500 uppercase">
                        <th className="px-6 py-4">Klien</th>
                        <th className="px-6 py-4">Template</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Harga</th>
                        <th className="px-6 py-4">Tanggal</th>
                        <th className="px-6 py-4">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {allPurchases.map((p) => (
                        <tr key={p.id} className="hover:bg-zinc-50/40 dark:hover:bg-zinc-800/30">
                          <td className="px-6 py-4 font-semibold text-zinc-900 dark:text-white">{p.profiles?.full_name || "Tanpa Nama"}</td>
                          <td className="px-6 py-4">{p.templates?.name || p.template_id}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <select
                                value={p.status}
                                onChange={(e) => handleUpdatePurchaseStatus(p.id, e.target.value)}
                                className="rounded-xl border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs focus:outline-none dark:bg-zinc-800 dark:text-white"
                              >
                                <option value="pending">Pending</option>
                                <option value="active">Active</option>
                                <option value="failed">Failed</option>
                              </select>
                              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                                p.status === "active"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
                                  : p.status === "failed"
                                  ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800"
                                  : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800"
                              }`}>
                                {p.status === "active" ? "Aktif" : p.status === "failed" ? "Gagal" : "Tertunda"}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-medium text-indigo-600 dark:text-indigo-400">Rp {Number(p.amount).toLocaleString("id-ID")}</td>
                          <td className="px-6 py-4 text-xs text-zinc-500">{new Date(p.created_at).toLocaleDateString("id-ID")}</td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleDeletePurchase(p.id)}
                              className="px-2.5 py-1.5 border border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 rounded-lg text-xs font-bold transition-all cursor-pointer"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Admin: Templates CRUD View */}
          {activeTab === "templates" && user?.role === "admin" && (
            <div>
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold">Kelola Template Website</h2>
                  <p className="text-xs text-zinc-500">Tambah, ubah, atau hapus produk template digital agensi Anda.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingTemplate(null);
                    setTId("");
                    setTName("");
                    setTCategory("Kuliner");
                    setTPrice(0);
                    setTDescription("");
                    setTImageUrl("☕");
                    setTFeatures("");
                    setTDemoUrl("#");
                    setShowTemplateForm(!showTemplateForm);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow transition-all cursor-pointer"
                >
                  {showTemplateForm ? "Batal Tambah" : "Tambah Template Baru"}
                </button>
              </div>

              {/* Form Tambah/Ubah Template */}
              {showTemplateForm && (
                <div className="mb-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm animate-fade-in">
                  <h3 className="text-sm font-bold mb-4">{editingTemplate ? "Ubah Template" : "Tambah Template Baru"}</h3>
                  <form onSubmit={handleCreateOrUpdateTemplate} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">ID / Slug Template</label>
                        <input
                          type="text"
                          required
                          disabled={!!editingTemplate}
                          placeholder="misal: kopi-nusantara"
                          value={tId}
                          onChange={(e) => setTId(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white disabled:opacity-50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Nama Template</label>
                        <input
                          type="text"
                          required
                          placeholder="misal: Kopi Nusantara - Landing Page"
                          value={tName}
                          onChange={(e) => setTName(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Kategori</label>
                        <select
                          value={tCategory}
                          onChange={(e) => setTCategory(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                        >
                          <option value="Kuliner">Kuliner</option>
                          <option value="Fashion">Fashion</option>
                          <option value="Jasa">Jasa</option>
                          <option value="Teknologi">Teknologi</option>
                          <option value="Kesehatan">Kesehatan</option>
                          <option value="Pendidikan">Pendidikan</option>
                          <option value="Lainnya">Lainnya</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Harga (IDR)</label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={tPrice}
                          onChange={(e) => setTPrice(Number(e.target.value))}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Emoji / Icon Gambar</label>
                        <input
                          type="text"
                          required
                          placeholder="☕ atau 👗 atau 💻"
                          value={tImageUrl}
                          onChange={(e) => setTImageUrl(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Demo URL</label>
                        <input
                          type="text"
                          required
                          value={tDemoUrl}
                          onChange={(e) => setTDemoUrl(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Fitur Utama (Pisahkan dengan koma)</label>
                        <input
                          type="text"
                          placeholder="Desain Responsif, SEO Friendly, Form WhatsApp"
                          value={tFeatures}
                          onChange={(e) => setTFeatures(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 mb-1">Deskripsi Produk</label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Masukkan deskripsi produk digital..."
                        value={tDescription}
                        onChange={(e) => setTDescription(e.target.value)}
                        className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">File ZIP Produk (.zip - Opsional)</label>
                        <input
                          type="file"
                          accept=".zip"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setTemplateZipFile(e.target.files[0]);
                            }
                          }}
                          className="w-full text-xs text-zinc-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-indigo-950/40 dark:file:text-indigo-400"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Gambar Banner / Screenshot (Opsional)</label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setTemplateBannerFile(e.target.files[0]);
                            }
                          }}
                          className="w-full text-xs text-zinc-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-indigo-950/40 dark:file:text-indigo-400"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow transition-all cursor-pointer"
                      >
                        {editingTemplate ? "Simpan Perubahan" : "Buat Template"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowTemplateForm(false);
                          setEditingTemplate(null);
                        }}
                        className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Daftar Template */}
              {allTemplates.length === 0 ? (
                <p className="text-zinc-500 text-sm py-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl">Belum ada template terdaftar.</p>
              ) : (
                <div className="overflow-x-auto rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 text-xs font-bold text-zinc-500 uppercase">
                        <th className="px-6 py-4">Gambar</th>
                        <th className="px-6 py-4">ID / Slug</th>
                        <th className="px-6 py-4">Nama Template</th>
                        <th className="px-6 py-4">Kategori</th>
                        <th className="px-6 py-4">Harga</th>
                        <th className="px-6 py-4">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {allTemplates.map((tpl) => (
                        <tr key={tpl.id} className="hover:bg-zinc-50/40 dark:hover:bg-zinc-800/30">
                           <td className="px-6 py-4">
                            {tpl.image_url && (tpl.image_url.startsWith("http") || tpl.image_url.startsWith("/")) ? (
                              <img
                                src={tpl.image_url}
                                alt={tpl.name}
                                className="w-10 h-10 object-cover rounded-lg shadow-sm"
                              />
                            ) : (
                              <span className="text-2xl">{tpl.image_url || "💻"}</span>
                            )}
                          </td>
                          <td className="px-6 py-4 font-mono text-xs">{tpl.id}</td>
                          <td className="px-6 py-4">
                            <div className="font-semibold text-zinc-900 dark:text-white">{tpl.name}</div>
                            <div className="text-xs text-zinc-400 line-clamp-1 max-w-xs">{tpl.description}</div>
                          </td>
                          <td className="px-6 py-4">{tpl.category}</td>
                          <td className="px-6 py-4 font-medium text-emerald-600 dark:text-emerald-400">Rp {Number(tpl.price).toLocaleString("id-ID")}</td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEditTemplateClick(tpl)}
                                className="px-2.5 py-1.5 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-350 rounded-lg text-xs font-bold transition-all cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteTemplate(tpl.id)}
                                className="px-2.5 py-1.5 border border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 rounded-lg text-xs font-bold transition-all cursor-pointer"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Admin: Sponsors View */}
          {activeTab === "sponsors" && user?.role === "admin" && (
            <div>
              <h2 className="text-xl font-bold mb-4">Pengajuan & Sponsor Aktif</h2>
              {allSponsors.length === 0 ? (
                <p className="text-zinc-500 text-sm py-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl">Belum ada pengajuan sponsorship.</p>
              ) : (
                <div className="overflow-x-auto rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 text-xs font-bold text-zinc-500 uppercase">
                        <th className="px-6 py-4">Brand / Company</th>
                        <th className="px-6 py-4">Website</th>
                        <th className="px-6 py-4">Tier</th>
                        <th className="px-6 py-4">Nilai</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Logo</th>
                        <th className="px-6 py-4">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {allSponsors.map((sp) => (
                        <tr key={sp.id} className="hover:bg-zinc-50/40 dark:hover:bg-zinc-800/30">
                          <td className="px-6 py-4">
                            <div className="font-semibold text-zinc-900 dark:text-white">{sp.company_name}</div>
                            <div className="text-xs text-zinc-400">{sp.email}</div>
                          </td>
                          <td className="px-6 py-4">
                            <a href={sp.website_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                              {sp.website_url}
                            </a>
                          </td>
                          <td className="px-6 py-4 capitalize font-semibold">{sp.tier}</td>
                          <td className="px-6 py-4 font-medium text-emerald-600 dark:text-emerald-400">Rp {Number(sp.amount).toLocaleString("id-ID")}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <select
                                value={sp.status}
                                onChange={(e) => handleUpdateSponsorStatus(sp.id, e.target.value)}
                                className="rounded-xl border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs focus:outline-none dark:bg-zinc-800 dark:text-white"
                              >
                                <option value="pending">Pending</option>
                                <option value="active">Active</option>
                                <option value="failed">Failed</option>
                              </select>
                              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                                sp.status === "active"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
                                  : sp.status === "failed"
                                  ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800"
                                  : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800"
                              }`}>
                                {sp.status === "active" ? "Aktif" : sp.status === "failed" ? "Gagal" : "Tertunda"}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {sp.logo_url && (
                              <img src={sp.logo_url} alt="logo" className="h-8 w-auto object-contain bg-zinc-100 p-1 rounded border dark:bg-zinc-800 dark:border-zinc-700" />
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <button
                              onClick={() => handleDeleteSponsorStatus(sp.id)}
                              className="px-2.5 py-1.5 border border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 rounded-lg text-xs font-bold transition-all cursor-pointer"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Admin: Blog Management View */}
          {activeTab === "blog" && user?.role === "admin" && (
            <div>
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold">Kelola Artikel Blog</h2>
                  <p className="text-xs text-zinc-500">Tulis, publikasikan, atau hapus artikel untuk pelaku bisnis UMKM.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingPost(null);
                      setBlogId("");
                      setBlogTitle("");
                      setBlogSummary("");
                      setBlogContent("");
                      setBlogImage("📰");
                      setBlogCategory("Bisnis");
                      setBlogAuthor("Admin");
                      setShowBlogForm(!showBlogForm);
                    }}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow transition-all cursor-pointer"
                  >
                    {showBlogForm ? "Batal Tambah" : "Tulis Artikel Baru"}
                  </button>
                  <Link href="/blog" className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-bold transition-all">
                    Lihat Blog Utama
                  </Link>
                </div>
              </div>

              {/* Form Tulis Artikel */}
              {showBlogForm && (
                <div className="mb-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm animate-fade-in">
                  <h3 className="text-sm font-bold mb-4">{editingPost ? "Edit Artikel" : "Tulis Artikel Baru"}</h3>
                  <form onSubmit={handleCreateOrUpdateBlogPost} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Slug / ID Artikel</label>
                        <input
                          type="text"
                          required
                          disabled={!!editingPost}
                          placeholder="misal: tips-desain-website"
                          value={blogId}
                          onChange={(e) => setBlogId(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white disabled:opacity-50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Kategori</label>
                        <input
                          type="text"
                          required
                          placeholder="misal: Bisnis, Pemasaran, Desain"
                          value={blogCategory}
                          onChange={(e) => setBlogCategory(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 mb-1">Judul Artikel</label>
                      <input
                        type="text"
                        required
                        placeholder="Masukkan judul artikel..."
                        value={blogTitle}
                        onChange={(e) => setBlogTitle(e.target.value)}
                        className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Emoji / Icon Gambar</label>
                        <input
                          type="text"
                          required
                          placeholder="📰"
                          value={blogImage}
                          onChange={(e) => setBlogImage(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Nama Penulis</label>
                        <input
                          type="text"
                          required
                          placeholder="Admin RemeFlow"
                          value={blogAuthor}
                          onChange={(e) => setBlogAuthor(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 mb-1">Ringkasan Pendek (Summary)</label>
                      <textarea
                        required
                        rows={2}
                        placeholder="Ringkasan singkat artikel..."
                        value={blogSummary}
                        onChange={(e) => setBlogSummary(e.target.value)}
                        className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="block text-xs font-semibold text-zinc-500">Konten Lengkap</label>
                        <button
                          type="button"
                          onClick={() => setBlogPreviewMode(!blogPreviewMode)}
                          className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          {blogPreviewMode ? "✍️ Mode Edit" : "👁️ Mode Pratinjau"}
                        </button>
                      </div>
                      
                      {blogPreviewMode ? (
                        <div className="w-full min-h-[150px] max-h-[300px] overflow-y-auto rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-4 text-xs whitespace-pre-wrap leading-relaxed prose prose-zinc dark:prose-invert">
                          {blogContent ? (
                            blogContent.split("\n\n").map((para, i) => {
                              if (para.startsWith("# ")) return <h1 key={i} className="text-lg font-bold mt-3 mb-1.5">{para.substring(2)}</h1>;
                              if (para.startsWith("## ")) return <h2 key={i} className="text-base font-bold mt-2.5 mb-1">{para.substring(3)}</h2>;
                              if (para.startsWith("### ")) return <h3 key={i} className="text-sm font-bold mt-2 mb-1">{para.substring(4)}</h3>;
                              if (para.trim().startsWith("- ")) {
                                return (
                                  <ul key={i} className="list-disc pl-4 space-y-0.5 my-1">
                                    {para.split("\n").map((li, j) => (
                                      <li key={j}>{li.substring(li.indexOf("- ") + 2)}</li>
                                    ))}
                                  </ul>
                                );
                              }
                              return <p key={i} className="mb-2">{para}</p>;
                            })
                          ) : (
                            <span className="text-zinc-400 italic">Belum ada konten ditulis.</span>
                          )}
                        </div>
                      ) : (
                        <textarea
                          required
                          rows={6}
                          placeholder="Tulis seluruh paragraf isi artikel di sini (mendukung format markdown dasar seperti # Heading dan - List)..."
                          value={blogContent}
                          onChange={(e) => setBlogContent(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                        />
                      )}
                    </div>

                    <button
                      type="submit"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow transition-all cursor-pointer"
                    >
                      {editingPost ? "Simpan Perubahan" : "Terbitkan Artikel"}
                    </button>
                  </form>
                </div>
              )}

              {/* Daftar Artikel */}
              {allPosts.length === 0 ? (
                <p className="text-zinc-500 text-sm py-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl">Belum ada artikel blog.</p>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {allPosts.map((post) => (
                    <div key={post.id} className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm flex flex-col justify-between">
                      <div>
                        <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{post.category}</span>
                        <h3 className="text-lg font-bold mt-1 text-zinc-900 dark:text-white">{post.title}</h3>
                        <p className="text-xs text-zinc-400 mt-2">Penulis: {post.author} • {new Date(post.published_at).toLocaleDateString("id-ID")}</p>
                      </div>
                      <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditBlogPostClick(post)}
                            className="text-xs font-bold text-indigo-600 hover:text-indigo-500 hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteBlogPost(post.id)}
                            className="text-xs font-bold text-red-600 hover:text-red-500 hover:underline cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                        <Link href={`/blog/${post.id}`} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                          Pratinjau Artikel →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Admin: Users Management View */}
          {activeTab === "users" && user?.role === "admin" && (
            <div>
              <h2 className="text-xl font-bold mb-4">Kelola Role Pengguna</h2>
              {allUsers.length === 0 ? (
                <p className="text-zinc-500 text-sm py-8 text-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl">Tidak ada pengguna.</p>
              ) : (
                <div className="overflow-x-auto rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 text-xs font-bold text-zinc-500 uppercase">
                        <th className="px-6 py-4">Nama</th>
                        <th className="px-6 py-4">ID User</th>
                        <th className="px-6 py-4">Role Saat Ini</th>
                        <th className="px-6 py-4">Ubah Role</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {allUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-zinc-50/40 dark:hover:bg-zinc-800/30">
                          <td className="px-6 py-4 font-semibold text-zinc-900 dark:text-white">{u.full_name || "Tanpa Nama"}</td>
                          <td className="px-6 py-4 text-xs text-zinc-500 font-mono">{u.id}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border capitalize ${
                              u.role === "admin"
                                ? "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400"
                                : u.role === "sponsor"
                                ? "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400"
                                : "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-850 dark:text-zinc-400"
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <select
                              value={u.role}
                              onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                              className="rounded-xl border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs focus:outline-none dark:bg-zinc-800 dark:text-white"
                            >
                              <option value="user">User</option>
                              <option value="sponsor">Sponsor</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Sponsor: My Sponsorship */}
          {activeTab === "my-sponsorship" && user?.role === "sponsor" && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Status Sponsorship Saya</h2>
                <Link href="/sponsors" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow transition-all">
                  Tambah Sponsorship
                </Link>
              </div>

              {/* Form Edit Identitas Sponsor */}
              {editingSponsor && (
                <div className="mb-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm animate-fade-in">
                  <h3 className="text-sm font-bold mb-4">Edit Identitas Brand/Sponsor ({editingSponsor.tier.toUpperCase()} Tier)</h3>
                  <form onSubmit={handleUpdateSponsor} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Nama Perusahaan / Brand</label>
                        <input
                          type="text"
                          required
                          value={editCompanyName}
                          onChange={(e) => setEditCompanyName(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Alamat Email Kontak</label>
                        <input
                          type="email"
                          required
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Website URL</label>
                        <input
                          type="url"
                          required
                          value={editWebsiteUrl}
                          onChange={(e) => setEditWebsiteUrl(e.target.value)}
                          className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-zinc-500 mb-1">Logo Baru (Opsional)</label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setSponsorLogoFile(e.target.files[0]);
                            }
                          }}
                          className="w-full text-xs text-zinc-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-indigo-950/40 dark:file:text-indigo-400"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow transition-all cursor-pointer"
                      >
                        Simpan Perubahan
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSponsor(null)}
                        className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {mySponsorships.length > 0 && (
                <div className="mb-8 rounded-3xl border border-zinc-200/80 bg-white p-6 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Statistik Visibilitas Sponsor</h3>
                    <p className="text-xs text-zinc-500">Performa penayangan logo brand Anda di landing page utama RemeFlow.</p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="bg-zinc-50 dark:bg-zinc-800/40 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-800">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase">Total Impresi</span>
                      <p className="text-xl font-black text-zinc-900 dark:text-white mt-1">{sponsorImpressions.toLocaleString("id-ID")}</p>
                      <p className="text-[9px] text-zinc-500 mt-0.5">Dilihat oleh pengunjung</p>
                    </div>
                    <div className="bg-zinc-50 dark:bg-zinc-800/40 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-800">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase">Total Klik Logo</span>
                      <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{sponsorClicks.toLocaleString("id-ID")}</p>
                      <p className="text-[9px] text-zinc-500 mt-0.5">Membuka tautan website</p>
                    </div>
                    <div className="bg-zinc-50 dark:bg-zinc-800/40 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-800">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase">Click-Through Rate (CTR)</span>
                      <p className="text-xl font-black text-indigo-600 dark:text-indigo-400 mt-1">{sponsorCtr.toFixed(1)}%</p>
                      <p className="text-[9px] text-zinc-500 mt-0.5">Rasio klik dibanding impresi</p>
                    </div>
                  </div>

                  {/* Trend chart */}
                  <div>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">Tren Impresi (7 Hari Terakhir)</span>
                    <div className="flex items-end gap-2 h-20 pt-6 mt-2">
                      {sponsorLast7Days.map((d, i) => {
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center group relative min-w-[20px]">
                            {/* Bar */}
                            <div 
                              className="w-full bg-indigo-500 rounded-t-sm hover:bg-indigo-450 transition-all cursor-pointer"
                              style={{ height: `${(d.impressions / maxSponsorImp) * 50}px` }}
                            />
                            {/* Date Label */}
                            <span className="text-[8px] text-zinc-400 mt-1.5 font-mono select-none">
                              {new Date(d.date).toLocaleDateString("id-ID", { day: "2-digit", month: "short" })}
                            </span>
                            {/* Tooltip */}
                            <div className="absolute bottom-full mb-1 bg-zinc-900 text-white text-[9px] rounded-lg p-1.5 opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
                              {d.impressions} Impresi • {d.clicks} Klik
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {mySponsorships.length === 0 ? (
                <div className="rounded-3xl border border-zinc-200 border-dashed p-12 text-center bg-white dark:bg-zinc-900 dark:border-zinc-800">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white">Belum Ada Sponsorship</h3>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Anda belum mendaftarkan sponsor brand saat ini.</p>
                  <Link href="/sponsors" className="mt-6 inline-flex items-center rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-bold text-white shadow transition-all">
                    Daftar Sponsor Sekarang
                  </Link>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {mySponsorships.map((sp) => (
                    <div key={sp.id} className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 capitalize">Tier {sp.tier}</span>
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                            sp.status === "active"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
                              : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800"
                          }`}>
                            {sp.status === "active" ? "Aktif" : "Menunggu Pembayaran"}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold mt-3 text-zinc-900 dark:text-white">{sp.company_name}</h3>
                        <p className="text-xs text-zinc-500 mt-1">Website: <a href={sp.website_url} target="_blank" rel="noopener noreferrer" className="hover:underline text-indigo-500">{sp.website_url}</a></p>
                        <p className="text-xs text-zinc-500 mt-1">Biaya: <strong className="text-indigo-600 dark:text-indigo-400">Rp {Number(sp.amount).toLocaleString("id-ID")}</strong></p>
                      </div>
                      <div className="mt-6 flex items-center justify-between gap-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/60">
                        {sp.logo_url && (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-zinc-400">Logo:</span>
                            <img src={sp.logo_url} alt="logo" className="h-8 w-auto object-contain bg-zinc-50 border p-1 rounded dark:bg-zinc-800" />
                          </div>
                        )}
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingSponsor(sp);
                              setEditCompanyName(sp.company_name);
                              setEditWebsiteUrl(sp.website_url);
                              setEditEmail(sp.email);
                            }}
                            className="px-3 py-1.5 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl text-xs font-bold transition-all cursor-pointer animate-pulse"
                          >
                            Edit Identitas
                          </button>
                          {sp.status !== "active" && sp.payment_intent_id && (
                            <Link href={`/sponsors`} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow hover:bg-indigo-500 transition-all">
                              Bayar Sponsorship
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* User/Sponsor: My Templates List */}
          {activeTab === "my-templates" && (user?.role === "user" || user?.role === "sponsor") && (
            <div>
              <h2 className="text-xl font-bold mb-4">Template Saya</h2>
              {myTemplates.length === 0 ? (
                <div className="rounded-3xl border border-zinc-200 border-dashed p-12 text-center bg-white dark:bg-zinc-900 dark:border-zinc-800">
                  <svg
                    className="mx-auto h-12 w-12 text-zinc-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                    />
                  </svg>
                  <h3 className="mt-2 text-sm font-bold text-zinc-900 dark:text-white">Belum Ada Template</h3>
                  <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                    Anda belum memiliki atau membeli template website premium saat ini.
                  </p>
                  <div className="mt-6">
                    <Link
                      href="/templates"
                      className="inline-flex items-center rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-bold text-white shadow-md transition-all"
                    >
                      Jelajahi Katalog
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {myTemplates.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="rounded-3xl bg-white border border-zinc-200/80 p-6 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            {tpl.category}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${
                              tpl.status === "active"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
                                : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800"
                            }`}
                          >
                            {tpl.status === "active" ? "Aktif" : "Menunggu Pembayaran"}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold mt-2">{tpl.name}</h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-1">Dipesan pada: {tpl.date}</p>
                      </div>

                      <div className="mt-6 flex gap-3">
                        {tpl.status === "active" ? (
                          <a
                            href={tpl.downloadUrl}
                            className="flex-1 text-center py-2.5 px-4 rounded-xl bg-zinc-900 text-white font-semibold text-xs hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 transition-all"
                          >
                            Unduh Template
                          </a>
                        ) : (
                          <Link
                            href={`/templates/${tpl.templateId}`}
                            className="flex-1 text-center py-2.5 px-4 rounded-xl bg-indigo-600 text-white font-semibold text-xs hover:bg-indigo-500 transition-all"
                          >
                            Bayar Sekarang (Stripe)
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
