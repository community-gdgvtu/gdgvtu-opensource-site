import { Link, useLocation } from "wouter";
import { useAuthContext } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Code2, Trophy, Building2, FolderGit2, LayoutDashboard, LogOut, User, Shield } from "lucide-react";

export function Navbar() {
  const { currentUser, dbUser, signOut, isLoading } = useAuthContext();
  const [location] = useLocation();

  const isActive = (path: string) => location === path || location.startsWith(path + "/");

  return (
    <nav className="border-b bg-white/95 backdrop-blur-sm sticky top-0 z-50 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm">
              <Code2 className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-foreground">
              CSoC
              <span className="text-primary ml-0.5">2026</span>
            </span>
          </Link>

          {/* Center nav links */}
          <div className="hidden md:flex items-center gap-1">
            <Link href="/projects">
              <Button
                variant={isActive("/projects") ? "secondary" : "ghost"}
                size="sm"
                className="gap-2"
              >
                <FolderGit2 className="w-4 h-4" />
                Projects
              </Button>
            </Link>
            <Link href="/organizations">
              <Button
                variant={isActive("/organizations") ? "secondary" : "ghost"}
                size="sm"
                className="gap-2"
              >
                <Building2 className="w-4 h-4" />
                Organizations
              </Button>
            </Link>
            <Link href="/leaderboard">
              <Button
                variant={isActive("/leaderboard") ? "secondary" : "ghost"}
                size="sm"
                className="gap-2"
              >
                <Trophy className="w-4 h-4" />
                Leaderboard
              </Button>
            </Link>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {isLoading ? (
              <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
            ) : currentUser ? (
              <>
                <Link href="/dashboard">
                  <Button variant={isActive("/dashboard") ? "secondary" : "ghost"} size="sm" className="gap-2 hidden sm:flex">
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </Button>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 rounded-full hover:ring-2 hover:ring-primary/20 transition-all">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={dbUser?.avatar ?? undefined} />
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                          {dbUser?.name?.slice(0, 2).toUpperCase() ?? "U"}
                        </AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-3 py-2">
                      <p className="font-medium text-sm truncate">{dbUser?.name ?? currentUser.displayName}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-xs text-muted-foreground truncate">{currentUser.email}</p>
                        {dbUser?.role && (
                          <Badge variant="secondary" className="text-xs capitalize h-4">
                            {dbUser.role}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard" className="cursor-pointer">
                        <LayoutDashboard className="w-4 h-4 mr-2" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/profile" className="cursor-pointer">
                        <User className="w-4 h-4 mr-2" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    {dbUser?.role === "admin" && (
                      <DropdownMenuItem asChild>
                        <Link href="/admin" className="cursor-pointer">
                          <Shield className="w-4 h-4 mr-2" />
                          Admin
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive cursor-pointer"
                      onClick={signOut}
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Link href="/login">
                <Button size="sm" className="gap-2">
                  Sign in with Google
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
