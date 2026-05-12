import { useGetLeaderboard } from "@workspace/api-client-react";
import { useAuthContext } from "@/lib/auth-context";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Star, Medal } from "lucide-react";

const RANK_ICONS = [
  <Trophy key={1} className="w-5 h-5 text-yellow-500" />,
  <Medal key={2} className="w-5 h-5 text-gray-400" />,
  <Medal key={3} className="w-5 h-5 text-amber-600" />,
];

const RANK_CLASSES = [
  "bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200",
  "bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200",
  "bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200",
];

export default function Leaderboard() {
  const { dbUser } = useAuthContext();
  const { data: entries, isLoading } = useGetLeaderboard({ limit: 50 });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-3xl mx-auto px-4 py-10 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Trophy className="w-8 h-8 text-yellow-500" />
            <h1 className="text-4xl font-bold">Leaderboard</h1>
          </div>
          <p className="text-muted-foreground text-lg">Top contributors earning points through merged PRs</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 10 }).map((_, i) => (
              <Card key={i} className="border-0 shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <Skeleton className="w-10 h-10 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-32 mb-2" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                    <Skeleton className="h-6 w-16" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : entries?.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Star className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">No contributors yet</p>
            <p className="text-sm mt-1">Be the first to earn points!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {entries?.map((entry: any, index: number) => {
              const isCurrentUser = dbUser?.id === entry.userId;
              const rankClass = index < 3 ? RANK_CLASSES[index] : "";

              return (
                <Card
                  key={entry.userId}
                  className={`border shadow-sm transition-all ${rankClass} ${isCurrentUser ? "ring-2 ring-primary" : ""}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      {/* Rank */}
                      <div className="w-8 flex items-center justify-center flex-shrink-0">
                        {index < 3 ? (
                          RANK_ICONS[index]
                        ) : (
                          <span className="text-sm font-bold text-muted-foreground w-6 text-center">
                            {entry.rank}
                          </span>
                        )}
                      </div>

                      {/* Avatar */}
                      <Avatar className="w-10 h-10 flex-shrink-0">
                        <AvatarImage src={entry.avatar ?? undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                          {entry.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm truncate">{entry.name}</p>
                          {isCurrentUser && (
                            <Badge variant="secondary" className="text-xs">You</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                          {entry.university && <span className="truncate max-w-[150px]">{entry.university}</span>}
                          {entry.githubUsername && (
                            <a
                              href={`https://github.com/${entry.githubUsername}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-primary transition-colors"
                            >
                              @{entry.githubUsername}
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Points */}
                      <div className="text-right flex-shrink-0">
                        <div className="font-bold text-lg text-foreground">{entry.points.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">points</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
