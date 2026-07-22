import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import {
  Bell, ChevronDown, Menu, X, LogOut, Settings, LayoutDashboard, Heart, MessageSquare,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: appointments } = trpc.appointment.myAppointments.useQuery(undefined, {
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  const { data: notifications } = trpc.user.notifications.useQuery(undefined, {
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  const unreadCount = notifications?.filter((n) => !n.isRead).length ?? 0;

  const isActive = (href: string) => location === href;

  const getDashboardLink = () => {
    if (user?.role === "admin") return "/admin";
    if (user?.role === "psychiatrist") return "/psychiatrist-dashboard";
    return "/dashboard";
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-border shadow-sm">
      <div className="container">
        <div className="flex items-center justify-between h-24 md:h-32 px-3 md:px-4">
          {/* Logo */}
          <Link href="/" className="flex items-center flex-shrink-0">
            <img
              src="/manus-storage/afya-handshake-logo_5dbbfc81.png"
              alt="AFYA"
              className="h-24 md:h-32 w-auto object-contain"
            />
          </Link>

          {/* Desktop Nav - Center */}
          <div className="hidden md:flex items-center gap-8 flex-1 justify-center">
            <Link
              href="/find"
              className={`text-base md:text-sm font-medium transition-colors ${
                isActive("/find") ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Find care
            </Link>
            <Link
              href="/ai-match"
              className={`text-base md:text-sm font-medium transition-colors ${
                isActive("/ai-match") ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              AI Matching
            </Link>
            <Link
              href="/find-clinics"
              className={`text-base md:text-sm font-medium transition-colors ${
                isActive("/find-clinics") || isActive("/clinics") ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Clinics
            </Link>
            <Link
              href="/find-pharmacies"
              className={`text-base md:text-sm font-medium transition-colors ${
                isActive("/find-pharmacies") || isActive("/pharmacy") ? "text-primary" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Pharmacies
            </Link>
          </div>

          {/* Right Side - Auth & Actions */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {/* Messages */}
                <Link href="/messages">
                  <Button variant="ghost" size="icon" className="relative">
                    <MessageSquare className="w-5 h-5" />
                  </Button>
                </Link>

                {/* Notifications */}
                <Link href={getDashboardLink()}>
                  <Button variant="ghost" size="icon" className="relative">
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs bg-primary text-primary-foreground">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </Badge>
                    )}
                  </Button>
                </Link>

                {/* User Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2 px-2">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">
                          {user?.name?.charAt(0)?.toUpperCase() ?? "U"}
                        </AvatarFallback>
                      </Avatar>
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <div className="px-3 py-2">
                      <p className="text-sm font-medium truncate">{user?.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href={getDashboardLink()} className="flex items-center gap-2 cursor-pointer">
                        <LayoutDashboard className="w-4 h-4" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/settings" className="flex items-center gap-2 cursor-pointer">
                        <Settings className="w-4 h-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/messages" className="flex items-center gap-2 cursor-pointer">
                        <MessageSquare className="w-4 h-4" />
                        Messages
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/favorites" className="flex items-center gap-2 cursor-pointer">
                        <Heart className="w-4 h-4" />
                        My Favorites
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive cursor-pointer">
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <a href="/custom-login">Sign In</a>
                </Button>

                <Button className="bg-emerald-600 text-white hover:bg-emerald-700" asChild>
                  <a href={getLoginUrl("/register-psychiatrist")}>
                    Join as provider
                  </a>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-border space-y-2 px-4">
            <Link
              href="/find"
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Find care
            </Link>
            <Link
              href="/ai-match"
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              AI Matching
            </Link>
            <Link
              href="/find-clinics"
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Clinics
            </Link>
            <Link
              href="/find-pharmacies"
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Pharmacies
            </Link>
            <Link
              href="/clinic-registration"
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Register Clinic
            </Link>
            <Link
              href="/pharmacy-registration"
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Register Pharmacy
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  href={getDashboardLink()}
                  className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/settings"
                  className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  Settings
                </Link>
                <Link
                  href="/messages"
                  className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  Messages
                </Link>
                <Link
                  href="/favorites"
                  className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  My Favorites
                </Link>
                <button
                  onClick={logout}
                  className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-destructive hover:bg-muted transition-colors"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="space-y-2 px-3 pt-2">
                <Button variant="outline" className="w-full" asChild>
                  <a href="/custom-login">Sign In</a>
                </Button>
                <Button className="w-full bg-emerald-600 text-white" asChild>
                  <a href={getLoginUrl("/register-psychiatrist")}>
                    Join as provider
                  </a>
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
