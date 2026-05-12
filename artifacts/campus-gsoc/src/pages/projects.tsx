import { useState } from "react";
import { Link } from "wouter";
import { useListProjects, useListOrganizations } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, GitPullRequest, Users, Search, SlidersHorizontal, ArrowRight } from "lucide-react";

const DIFFICULTY_COLORS = {
  easy: "default",
  medium: "secondary",
  hard: "destructive",
} as const;

export default function Projects() {
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("all");
  const [orgId, setOrgId] = useState("all");

  const { data: projects, isLoading } = useListProjects({
    status: "open",
    ...(search ? { search } : {}),
    ...(difficulty !== "all" ? { difficulty } : {}),
    ...(orgId !== "all" ? { orgId } : {}),
  } as any);

  const { data: orgs } = useListOrganizations({ status: "approved" } as any);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <h1 className="text-4xl font-bold text-foreground mb-2">Open Projects</h1>
          <p className="text-muted-foreground text-lg">
            {projects?.length ?? "..."} open-source projects looking for contributors
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              className="pl-9 bg-white"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={difficulty} onValueChange={setDifficulty}>
            <SelectTrigger className="w-[160px] bg-white">
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All difficulties</SelectItem>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
          <Select value={orgId} onValueChange={setOrgId}>
            <SelectTrigger className="w-[200px] bg-white">
              <SelectValue placeholder="Organization" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All organizations</SelectItem>
              {orgs?.map((org: any) => (
                <SelectItem key={org.id} value={org.id}>{org.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-sm">
                <CardContent className="p-5">
                  <Skeleton className="h-5 w-20 mb-3" />
                  <Skeleton className="h-5 w-full mb-2" />
                  <Skeleton className="h-4 w-full mb-1" />
                  <Skeleton className="h-4 w-3/4 mb-4" />
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-16" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : projects?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <GitPullRequest className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">No projects found</p>
            <p className="text-sm mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects?.map((project: any) => (
              <Link key={project.id} href={`/projects/${project.id}`}>
                <Card className="h-full border-0 shadow-sm hover:shadow-md transition-all cursor-pointer group">
                  <CardContent className="p-5 flex flex-col h-full">
                    <div className="flex items-start justify-between mb-3">
                      <Badge variant={DIFFICULTY_COLORS[project.difficulty as keyof typeof DIFFICULTY_COLORS] ?? "secondary"} className="capitalize">
                        {project.difficulty}
                      </Badge>
                      {project.isFeatured && <Star className="w-4 h-4 text-yellow-500 fill-yellow-400" />}
                    </div>

                    <h3 className="font-semibold text-base mb-2 group-hover:text-primary transition-colors line-clamp-1">
                      {project.title}
                    </h3>
                    <p className="text-sm text-muted-foreground flex-1 mb-4 line-clamp-3 leading-relaxed">
                      {project.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {project.techStack?.slice(0, 4).map((tech: string) => (
                        <Badge key={tech} variant="secondary" className="text-xs">{tech}</Badge>
                      ))}
                    </div>

                    <div className="pt-4 border-t flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <GitPullRequest className="w-3.5 h-3.5" />
                        <span className="truncate max-w-[120px]">{project.orgName ?? "Open Source"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        <span>{project.acceptedCount}/{project.slots} slots</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
