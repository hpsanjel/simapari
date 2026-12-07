export interface NavItem {
  label: string;
  href: string;
  slug: string;
}

export const primaryNavigation: readonly NavItem[] = [
  { label: "Home", href: "/", slug: "home" },
  { label: "National", href: "/category/national", slug: "national" },
  { label: "Politics", href: "/category/politics", slug: "politics" },
  { label: "International", href: "/category/international", slug: "international" },
  { label: "Business", href: "/category/business", slug: "business" },
  { label: "Technology", href: "/category/technology", slug: "technology" },
  { label: "Sports", href: "/category/sports", slug: "sports" },
  { label: "Entertainment", href: "/category/entertainment", slug: "entertainment" },
  { label: "Opinion", href: "/category/opinion", slug: "opinion" },
] as const;

export const adminNavigation: readonly NavItem[] = [
  { label: "Overview", href: "/admin/dashboard", slug: "dashboard" },
  { label: "Articles", href: "/admin/articles", slug: "articles" },
  { label: "Categories", href: "/admin/categories", slug: "categories" },
  { label: "Authors", href: "/admin/authors", slug: "authors" },
  { label: "Media", href: "/admin/media", slug: "media" },
  { label: "Comments", href: "/admin/comments", slug: "comments" },
  { label: "Advertisements", href: "/admin/advertisements", slug: "advertisements" },
  { label: "Users", href: "/admin/users", slug: "users" },
  { label: "Settings", href: "/admin/settings", slug: "settings" },
] as const;
