import type { NavItem } from "@/types";

export const mainNavItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: "LayoutDashboard",
    description: "Your financial command center",
  },
  {
    title: "My Life",
    href: "/life",
    icon: "Heart",
    description: "Family, responsibilities & context",
  },
  {
    title: "Upload",
    href: "/upload",
    icon: "Upload",
    description: "Upload bank statements",
  },
  {
    title: "My Money",
    href: "/money",
    icon: "Wallet",
    description: "Income, spending & assets",
  },
  {
    title: "My Plan",
    href: "/plan",
    icon: "Target",
    description: "Goals & action roadmap",
  },
  {
    title: "Learn",
    href: "/learn",
    icon: "GraduationCap",
    description: "Personalized financial education",
  },
  {
    title: "Enable",
    href: "/enable",
    icon: "Zap",
    description: "Take action on recommendations",
  },
  {
    title: "Companion",
    href: "/companion",
    icon: "MessageCircle",
    description: "AI financial assistant",
  },
  {
    title: "Monitor",
    href: "/monitor",
    icon: "Activity",
    description: "Track progress & alerts",
  },
];
