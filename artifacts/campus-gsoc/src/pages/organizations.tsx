import { useState } from "react";
import { Link } from "wouter";
import { useListOrganizations } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Search, ExternalLink, FolderGit2, ArrowRight } from "lucide-react";

export default function Organizations() {
  const [search, setSearch] = useState("");

  const { data: orgs, isLoading } = useListOrganizations({ status: "approved" } as any);

  const filtered = orgs?.filter((org: any) =>
    !search || org.name.toLowerCase().includes(search.toLowerCase()) || org.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <h1 className="text-4xl font-bold mb-2">Organizations</h1>
          <p className="text-muted-foreground text-lg">
            {filtered?.length ?? "..."} organizations participating in CSoC 2026
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="relative max-w-md mb-8">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search organizations..."
            className="pl-9 bg-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-sm">
                <CardContent className="p-6">
                  <Skeleton className="h-12 w-12 rounded-xl mb-4" />
                  <Skeleton className="h-5 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-full mb-1" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filtered?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Building2 className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">No organizations found</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered?.map((org: any) => (
              <Link key={org.id} href={`/projects?orgId=${org.id}`}>
                <Card className="h-full border-0 shadow-sm hover:shadow-md transition-all cursor-pointer group">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      {org.logoUrl ? (
                        <img src={org.logoUrl} alt={org.name} className="w-8 h-8 object-contain" />
                      ) : (
                        <Building2 className="w-6 h-6 text-primary" />
                      )}
                    </div>

                    <h3 className="font-semibold text-base mb-2 group-hover:text-primary transition-colors">
                      {org.name}
                    </h3>
                    <p className="text-sm text-muted-foreground flex-1 line-clamp-3 leading-relaxed mb-4">
                      {org.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {org.tags?.slice(0, 3).map((tag: string) => (
                        <Badge key={tag} variant="secondary" className="text-xs">{tag}</Badge>
                      ))}
                    </div>

                    <div className="pt-4 border-t flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <FolderGit2 className="w-3.5 h-3.5" />
                        <span>{org.projectCount ?? 0} projects</span>
                      </div>
                      {org.website && (
                        <a
                          href={org.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1 hover:text-primary transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Website
                        </a>
                      )}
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
