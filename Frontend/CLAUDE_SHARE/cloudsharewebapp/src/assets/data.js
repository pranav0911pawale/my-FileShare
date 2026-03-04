import { LayoutDashboard, Upload, Folder, CreditCard, Receipt, Globe } from "lucide-react";

export const features = [
  {
    iconName: "ArrowUpCircle",
    iconColor: "text-purple-500",
    title: "Easy File Upload",
    description:
      "Quickly upload your files with our intuitive drag-and-drop interface.",
  },
  {
    iconName: "Shield",
    iconColor: "text-green-500",
    title: "Secure Storage",
    description:
      "Your files are encrypted and stored securely in our cloud infrastructure.",
  },
  {
    iconName: "Share2",
    iconColor: "text-purple-500",
    title: "Simple Sharing",
    description:
      "Share files with anyone using secure links that you control.",
  },
  {
    iconName: "CreditCard",
    iconColor: "text-blue-500",
    title: "Flexible Credits",
    description:
      "Purchase and use credits flexibly based on your storage and sharing needs.",
  },
  {
    iconName: "FolderKanban",
    iconColor: "text-orange-500",
    title: "File Management",
    description:
      "Organize, rename, delete, and manage your files effortlessly in one place.",
  },
  {
    iconName: "Receipt",
    iconColor: "text-emerald-500",
    title: "Transactions",
    description:
      "Track your credit purchases and payment history with complete transparency.",
  },
];

export const pricingPlans = [
  {
    name: "Starter",
    description: "Perfect for individuals getting started.",
    price: "$9/month",
    highlighted: false,
    features: [
      "1 Project",
      "Basic Analytics",
      "Email Support",
      "Community Access"
    ]
  },
  {
    name: "Pro",
    description: "Best for growing teams and professionals.",
    price: "$29/month",
    highlighted: true,
    features: [
      "Unlimited Projects",
      "Advanced Analytics",
      "Priority Email Support",
      "Team Collaboration",
      "API Access"
    ]
  },
  {
    name: "Enterprise",
    description: "For large organizations with advanced needs.",
    price: "Custom Pricing",
    highlighted: false,
    features: [
      "Dedicated Account Manager",
      "24/7 Phone Support",
      "Custom Integrations",
      "Advanced Security",
      "Unlimited Team Members"
    ]
  }
];

export const testimonials = [
  {
    name: "Rahul Sharma",
    role: "Backend Developer",
    company: "TechNova Solutions",
    message:
      "The backend architecture and REST API implementation were exceptionally well structured. Authentication, authorization, and security practices were implemented at a production-ready level.",
    image: "https://randomuser.me/api/portraits/men/32.jpg",
    rating: 5
  },
  {
    name: "Sneha Patil",
    role: "Frontend Developer",
    company: "CodeCraft Labs",
    message:
      "The user interface is clean, responsive, and thoughtfully designed. Component structure and state management reflect strong frontend engineering practices.",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
    rating: 5
  },
  {
    name: "Amit Kulkarni",
    role: "Full Stack Developer",
    company: "NextGen Systems",
    message:
      "The integration between backend and frontend was seamless. Features like pagination, role-based access control, and API performance optimization were handled efficiently.",
    image: "https://randomuser.me/api/portraits/men/65.jpg",
    rating: 4
  },
  {
    name: "Priya Deshmukh",
    role: "Software Engineer",
    company: "InnovateX Technologies",
    message:
      "The project demonstrates strong understanding of scalable system design, clean coding principles, and real-world application development standards.",
    image: "https://randomuser.me/api/portraits/women/68.jpg",
    rating: 5
  }
];

export const SIDE_MENU_DATA = [
  {
    id: "01",
    label: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    id: "02",
    label: "Upload",
    icon: Upload,
    path: "/upload",
  },
  {
    id: "03",
    label: "My Files",
    icon: Folder,
    path: "/my-files",
  },
  {
    id: "04",
    label: "Public Files",  // ✅ Added
    icon: Globe,
    path: "/public-files",
  },
  {
    id: "05",
    label: "Subscription",
    icon: CreditCard,
    path: "/subscriptions",
  },
  {
    id: "06",
    label: "Transactions",
    icon: Receipt,
    path: "/transactions",
  },
];