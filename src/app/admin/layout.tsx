// src/app/admin/layout.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, ShoppingBag, UtensilsCrossed, BarChart3, ChefHat } from "lucide-react";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  if (!session || !["ADMIN", "STAFF"].includes(role)) redirect("/");

  const navItems = [
    { href: "/admin",          label: "Dashboard",  icon: LayoutDashboard },
    { href: "/admin/orders",   label: "Orders",     icon: ShoppingBag },
    { href: "/admin/menu",     label: "Menu",       icon: UtensilsCrossed },
    { href: "/admin/analytics",label: "Analytics",  icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-56 bg-orange-950 text-white flex-shrink-0 flex flex-col hidden md:flex">
        <div className="px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-2 font-display font-bold text-lg">
            <ChefHat className="w-5 h-5 text-orange-400" />
            Bites & Sips
          </div>
          <p className="text-white/40 text-xs mt-0.5">Admin panel</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors">
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="px-5 py-4 border-t border-white/10">
          <p className="text-white/50 text-xs truncate">{session.user?.name}</p>
          <p className="text-white/30 text-xs">{role}</p>
          <Link href="/" className="text-white/50 hover:text-white text-xs mt-2 inline-block transition-colors">
            ← Back to site
          </Link>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-orange-950 text-white px-4 py-3 flex items-center gap-4 border-b border-white/10">
        <ChefHat className="w-5 h-5 text-orange-400" />
        <span className="font-display font-bold">Admin</span>
        <div className="flex gap-3 ml-auto">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="text-white/70 hover:text-white transition-colors">
              <item.icon className="w-4 h-4" />
            </Link>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-auto bg-gray-50 md:pt-0 pt-14">
        {children}
      </div>
    </div>
  );
}
