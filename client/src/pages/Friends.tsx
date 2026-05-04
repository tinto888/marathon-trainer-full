import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Check, X, Users, Search, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";

const LEVEL_LABELS: Record<string, string> = {
  beginner: "초급",
  intermediate: "중급",
  advanced: "고급",
};

function Avatar({ emoji, color, imageUrl, size = 10 }: { emoji?: string | null; color?: string | null; imageUrl?: string | null; size?: number }) {
  if (imageUrl) {
    return <img src={imageUrl} className={`w-${size} h-${size} rounded-full object-cover border-2 border-border`} />;
  }
  return (
    <div
      className={`w-${size} h-${size} rounded-full flex items-center justify-center text-xl font-bold border-2 border-border`}
      style={{ background: color || "#06b6d4" }}
    >
      {emoji || "🏃"}
    </div>
  );
}

export default function Friends() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const utils = trpc.useUtils();

  const { data: friends = [], isLoading: friendsLoading } = trpc.social.friends.useQuery();
  const { data: pendingRequests = [] } = trpc.social.pendingRequests.useQuery();
  const { data: allUsers = [] } = trpc.social.users.useQuery();

  const sendRequest = trpc.social.sendFriendRequest.useMutation({
    onSuccess: () => utils.social.friends.invalidate(),
  });
  const respondRequest = trpc.social.respondFriendRequest.useMutation({
    onSuccess: () => {
      utils.social.friends.invalidate();
      utils.social.pendingRequests.invalidate();
    },
  });

  // Filter users for search (exclude self and existing friends)
  const friendIds = new Set(friends.map((f) => f.friendId));
  const pendingIds = new Set(pendingRequests.map((r) => r.requesterId));

  const searchResults = searchQuery.trim().length >= 1
    ? allUsers.filter((u) =>
        u.id !== user?.id &&
        !friendIds.has(u.id) &&
        (u.name?.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  return (
    <div className="max-w-2xl mx-auto pb-24">
      <div className="mono-label mb-2">FRIENDS</div>
      <h1 className="text-2xl font-black mb-6">친구 관리</h1>

      {/* Pending Requests */}
      {pendingRequests.length > 0 && (
        <div className="blueprint-card mb-6 p-4">
          <div className="mono-label mb-3 flex items-center gap-2">
            <Badge variant="destructive" className="text-xs">{pendingRequests.length}</Badge>
            받은 친구 요청
          </div>
          <div className="space-y-3">
            {pendingRequests.map((req) => (
              <div key={req.friendshipId} className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
                <Avatar emoji={req.avatarEmoji} color={req.avatarColor} imageUrl={req.avatarImageUrl} size={10} />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{req.name || "사용자"}</div>
                  <div className="text-xs text-muted-foreground">친구 요청을 보냈습니다</div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="bg-cyan-500 hover:bg-cyan-600 text-white"
                    onClick={() => respondRequest.mutate({ friendshipId: req.friendshipId, status: "accepted" })}
                    disabled={respondRequest.isPending}
                  >
                    <Check className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => respondRequest.mutate({ friendshipId: req.friendshipId, status: "rejected" })}
                    disabled={respondRequest.isPending}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Add Friends */}
      <div className="blueprint-card mb-6 p-4">
        <div className="mono-label mb-3">FIND FRIENDS</div>
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="이름으로 친구 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        {searchResults.length > 0 && (
          <div className="space-y-2">
            {searchResults.map((u) => (
              <div key={u.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                <Avatar emoji={u.avatarEmoji} color={u.avatarColor} imageUrl={u.avatarImageUrl} size={9} />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{u.name || "사용자"}</div>
                  {u.trainingLevel && (
                    <div className="text-xs text-muted-foreground">{LEVEL_LABELS[u.trainingLevel] || u.trainingLevel}</div>
                  )}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => sendRequest.mutate({ addresseeId: u.id })}
                  disabled={sendRequest.isPending}
                >
                  <UserPlus className="w-4 h-4 mr-1" />
                  요청
                </Button>
              </div>
            ))}
          </div>
        )}
        {searchQuery.trim().length >= 1 && searchResults.length === 0 && (
          <div className="text-center text-sm text-muted-foreground py-4">검색 결과가 없습니다</div>
        )}
      </div>

      {/* Friends List */}
      <div className="blueprint-card p-4">
        <div className="mono-label mb-3 flex items-center gap-2">
          <Users className="w-4 h-4" />
          내 친구 ({friends.length}명)
        </div>
        {friendsLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted/40 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : friends.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-3">👥</div>
            <p className="text-sm text-muted-foreground">아직 친구가 없습니다.<br />위에서 친구를 검색하여 추가해보세요.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {friends.map((f) => (
              <div
                key={f.friendId}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => navigate(`/compare/${f.friendId}`)}
              >
                <Avatar emoji={f.avatarEmoji} color={f.avatarColor} imageUrl={f.avatarImageUrl} size={10} />
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate">{f.name || "사용자"}</div>
                  {f.trainingLevel && (
                    <div className="text-xs text-muted-foreground">{LEVEL_LABELS[f.trainingLevel] || f.trainingLevel}</div>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>기록 비교</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
