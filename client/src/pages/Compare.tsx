import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useState, useMemo } from "react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, getDaysInMonth, getDay } from "date-fns";
import { ko } from "date-fns/locale";
import { ArrowLeft, Users, Trophy, TrendingUp, Flame, Mountain, Timer, MapPin, ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import { useLocation, useRoute } from "wouter";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

type Period = "week" | "month";
type ViewMode = "stats" | "calendar";

function AvatarCircle({ emoji, color, imageUrl, size = 10 }: { emoji?: string | null; color?: string | null; imageUrl?: string | null; size?: number }) {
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

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function CalendarGrid({
  year,
  month,
  workouts,
  label,
  color,
}: {
  year: number;
  month: number;
  workouts: { workoutDate: string | Date; distanceKm?: number | null; durationMin?: number | null; workoutType?: string }[];
  label: string;
  color: string;
}) {
  const daysInMonth = getDaysInMonth(new Date(year, month - 1, 1));
  const firstDayOfWeek = getDay(new Date(year, month - 1, 1));

  const workoutsByDay: Record<number, typeof workouts> = {};
  for (const w of workouts) {
    const d = new Date(w.workoutDate);
    const day = d.getDate();
    if (!workoutsByDay[day]) workoutsByDay[day] = [];
    workoutsByDay[day].push(w);
  }

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="flex-1 min-w-0">
      <div className="text-sm font-bold mb-2 flex items-center gap-2">
        <div className="w-3 h-3 rounded-full" style={{ background: color }} />
        {label}
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-xs text-muted-foreground py-1 font-medium">{d}</div>
        ))}
        {cells.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} />;
          const ws = workoutsByDay[day] || [];
          const hasWorkout = ws.length > 0;
          const totalKm = ws.reduce((s, w) => s + (w.distanceKm || 0), 0);
          return (
            <div
              key={day}
              className={`aspect-square flex flex-col items-center justify-center rounded text-xs
                ${hasWorkout ? "text-white font-bold" : "text-muted-foreground"}`}
              style={hasWorkout ? { background: color } : {}}
              title={hasWorkout ? `${ws.length}회 운동 · ${totalKm.toFixed(1)}km` : ""}
            >
              <span>{day}</span>
              {hasWorkout && totalKm > 0 && (
                <span className="text-[9px] leading-none opacity-90">{totalKm.toFixed(0)}k</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CompareStatCard({
  icon,
  label,
  myVal,
  otherVal,
  myWins,
  noBold,
}: {
  icon: React.ReactNode;
  label: string;
  myVal: string;
  otherVal: string;
  myWins: boolean;
  noBold?: boolean;
}) {
  return (
    <div className="blueprint-card p-3">
      <div className="flex items-center gap-1 mb-2 justify-center">
        {icon}
        <span className="mono-label" style={{ color: "inherit" }}>{label}</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="text-center flex-1">
          <div className={`text-sm ${!noBold && myWins ? "font-black text-cyan-400" : "font-medium"}`}>{myVal}</div>
          <div className="text-[10px] text-muted-foreground">나</div>
        </div>
        <div className="text-xs text-muted-foreground font-bold">vs</div>
        <div className="text-center flex-1">
          <div className={`text-sm ${!noBold && !myWins ? "font-black text-purple-400" : "font-medium"}`}>{otherVal}</div>
          <div className="text-[10px] text-muted-foreground">상대</div>
        </div>
      </div>
    </div>
  );
}

export default function Compare() {
  const [, navigate] = useLocation();
  const [matchRoute, params] = useRoute("/compare/:userId");
  const friendIdFromRoute = matchRoute && params?.userId ? parseInt(params.userId) : null;

  const [selectedUserId, setSelectedUserId] = useState<number | null>(friendIdFromRoute);
  const [period, setPeriod] = useState<Period>("week");
  const [viewMode, setViewMode] = useState<ViewMode>("stats");
  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(new Date().getMonth() + 1);

  const { data: friends = [] } = trpc.social.friends.useQuery();
  const { data: me } = trpc.auth.me.useQuery();

  const dateRange = useMemo(() => {
    const now = new Date();
    if (period === "week") {
      return {
        from: startOfWeek(now, { weekStartsOn: 1 }).toISOString(),
        to: endOfWeek(now, { weekStartsOn: 1 }).toISOString(),
      };
    }
    return {
      from: startOfMonth(now).toISOString(),
      to: endOfMonth(now).toISOString(),
    };
  }, [period]);

  const { data: compareData, isLoading: comparing, error: compareError } = trpc.social.compare.useQuery(
    { otherUserId: selectedUserId!, from: dateRange.from, to: dateRange.to },
    { enabled: !!selectedUserId, retry: false }
  );

  const { data: calendarData } = trpc.social.calendarCompare.useQuery(
    { otherUserId: selectedUserId!, year: calYear, month: calMonth },
    { enabled: !!selectedUserId && viewMode === "calendar", retry: false }
  );

  const selectedFriend = friends.find((f) => f.friendId === selectedUserId);

  const chartData = useMemo(() => {
    if (!compareData) return [];
    return [
      { name: "거리(km)", 나: Number(compareData.user1?.totalKm || 0).toFixed(1), 친구: Number(compareData.user2?.totalKm || 0).toFixed(1) },
      { name: "횟수", 나: Number(compareData.user1?.workoutCount || 0), 친구: Number(compareData.user2?.workoutCount || 0) },
      { name: "시간(분)", 나: Number(compareData.user1?.totalDuration || 0), 친구: Number(compareData.user2?.totalDuration || 0) },
    ];
  }, [compareData]);

  const prevMonth = () => {
    if (calMonth === 1) { setCalYear(y => y - 1); setCalMonth(12); }
    else setCalMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (calMonth === 12) { setCalYear(y => y + 1); setCalMonth(1); }
    else setCalMonth(m => m + 1);
  };

  return (
    <div className="max-w-3xl mx-auto pb-24">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="icon" onClick={() => navigate("/social")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <div className="mono-label">COMPARE RECORDS</div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <Users className="w-6 h-6 text-cyan-400" />
            기록 비교
          </h1>
        </div>
      </div>

      {/* Friend Selector */}
      <div className="blueprint-card p-4 mb-6">
        <div className="mono-label mb-3 flex items-center gap-2">
          <Users className="w-4 h-4" />
          비교할 친구 선택
        </div>
        {friends.length === 0 ? (
          <div className="text-center py-6">
            <div className="text-3xl mb-2">👥</div>
            <p className="text-sm text-muted-foreground mb-3">친구가 없습니다. 먼저 친구를 추가해주세요.</p>
            <Button variant="outline" size="sm" onClick={() => navigate("/friends")}>
              친구 추가하기
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {friends.map((f) => (
              <button
                key={f.friendId}
                onClick={() => setSelectedUserId(f.friendId)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all text-sm
                  ${selectedUserId === f.friendId
                    ? "border-cyan-500 bg-cyan-500/10 text-cyan-400"
                    : "border-border bg-muted/30 hover:bg-muted/50"
                  }`}
              >
                <AvatarCircle emoji={f.avatarEmoji} color={f.avatarColor} imageUrl={f.avatarImageUrl} size={7} />
                <span className="font-medium">{f.name || "친구"}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedUserId && (
        <>
          {/* View Mode Toggle */}
          <div className="flex gap-2 mb-4">
            <Button
              size="sm"
              onClick={() => setViewMode("stats")}
              className={viewMode === "stats" ? "bg-cyan-500 hover:bg-cyan-600 text-white" : ""}
              variant={viewMode === "stats" ? "default" : "outline"}
            >
              <TrendingUp className="w-4 h-4 mr-1" />
              통계 비교
            </Button>
            <Button
              size="sm"
              onClick={() => setViewMode("calendar")}
              className={viewMode === "calendar" ? "bg-cyan-500 hover:bg-cyan-600 text-white" : ""}
              variant={viewMode === "calendar" ? "default" : "outline"}
            >
              <Calendar className="w-4 h-4 mr-1" />
              달력 비교
            </Button>
          </div>

          {/* Stats View */}
          {viewMode === "stats" && (
            <>
              <div className="flex gap-2 mb-4">
                {(["week", "month"] as Period[]).map((p) => (
                  <Button
                    key={p}
                    size="sm"
                    onClick={() => setPeriod(p)}
                    className={period === p ? "bg-cyan-500 hover:bg-cyan-600 text-white" : ""}
                    variant={period === p ? "default" : "outline"}
                  >
                    {p === "week" ? "이번 주" : "이번 달"}
                  </Button>
                ))}
                <span className="mono-label self-center text-xs">
                  {format(new Date(dateRange.from), "M/d", { locale: ko })} ~ {format(new Date(dateRange.to), "M/d", { locale: ko })}
                </span>
              </div>

              {compareError ? (
                <div className="blueprint-card p-6 text-center">
                  <div className="text-3xl mb-2">🔒</div>
                  <p className="text-sm text-muted-foreground">친구 관계인 사용자만 기록을 비교할 수 있습니다.</p>
                </div>
              ) : comparing ? (
                <div className="blueprint-card p-8 text-center">
                  <div className="animate-spin w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">데이터를 불러오는 중...</p>
                </div>
              ) : compareData ? (
                <>
                  {/* VS Header */}
                  <div className="flex items-center justify-center gap-6 mb-6">
                    <div className="text-center">
                      <AvatarCircle emoji={me?.avatarEmoji} color={me?.avatarColor} imageUrl={me?.avatarImageUrl} size={14} />
                      <div className="font-bold text-sm mt-1">{me?.name || "나"}</div>
                    </div>
                    <div className="text-3xl font-black text-pink-400">VS</div>
                    <div className="text-center">
                      <AvatarCircle emoji={selectedFriend?.avatarEmoji} color={selectedFriend?.avatarColor} imageUrl={selectedFriend?.avatarImageUrl} size={14} />
                      <div className="font-bold text-sm mt-1">{selectedFriend?.name || "친구"}</div>
                    </div>
                  </div>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                    <CompareStatCard
                      icon={<MapPin className="w-4 h-4" />}
                      label="총 거리"
                      myVal={`${Number(compareData.user1?.totalKm || 0).toFixed(1)} km`}
                      otherVal={`${Number(compareData.user2?.totalKm || 0).toFixed(1)} km`}
                      myWins={Number(compareData.user1?.totalKm || 0) >= Number(compareData.user2?.totalKm || 0)}
                    />
                    <CompareStatCard
                      icon={<Timer className="w-4 h-4" />}
                      label="총 시간"
                      myVal={`${Math.round(Number(compareData.user1?.totalDuration || 0))} 분`}
                      otherVal={`${Math.round(Number(compareData.user2?.totalDuration || 0))} 분`}
                      myWins={Number(compareData.user1?.totalDuration || 0) >= Number(compareData.user2?.totalDuration || 0)}
                    />
                    <CompareStatCard
                      icon={<Trophy className="w-4 h-4" />}
                      label="운동 횟수"
                      myVal={`${Number(compareData.user1?.workoutCount || 0)} 회`}
                      otherVal={`${Number(compareData.user2?.workoutCount || 0)} 회`}
                      myWins={Number(compareData.user1?.workoutCount || 0) >= Number(compareData.user2?.workoutCount || 0)}
                    />
                    <CompareStatCard
                      icon={<Flame className="w-4 h-4" />}
                      label="칼로리"
                      myVal={`${Number(compareData.user1?.totalCalories || 0)} kcal`}
                      otherVal={`${Number(compareData.user2?.totalCalories || 0)} kcal`}
                      myWins={Number(compareData.user1?.totalCalories || 0) >= Number(compareData.user2?.totalCalories || 0)}
                    />
                    <CompareStatCard
                      icon={<Mountain className="w-4 h-4" />}
                      label="고도 상승"
                      myVal={`${Math.round(Number(compareData.user1?.totalElevation || 0))} m`}
                      otherVal={`${Math.round(Number(compareData.user2?.totalElevation || 0))} m`}
                      myWins={Number(compareData.user1?.totalElevation || 0) >= Number(compareData.user2?.totalElevation || 0)}
                    />
                    <CompareStatCard
                      icon={<TrendingUp className="w-4 h-4" />}
                      label="평균 페이스"
                      myVal={compareData.user1?.avgPace || "-"}
                      otherVal={compareData.user2?.avgPace || "-"}
                      myWins={false}
                      noBold
                    />
                  </div>

                  {/* Bar Chart */}
                  <div className="blueprint-card p-4">
                    <div className="mono-label mb-3">COMPARISON CHART</div>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#888" }} />
                        <YAxis tick={{ fontSize: 10, fill: "#888" }} />
                        <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid #333", borderRadius: 8 }} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Bar dataKey="나" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="친구" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : null}
            </>
          )}

          {/* Calendar View */}
          {viewMode === "calendar" && (
            <div className="blueprint-card p-4">
              <div className="flex items-center justify-between mb-4">
                <Button variant="ghost" size="icon" onClick={prevMonth}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <div className="font-bold">{calYear}년 {calMonth}월</div>
                <Button variant="ghost" size="icon" onClick={nextMonth}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>

              {calendarData ? (
                <>
                  <div className="flex gap-4">
                    <CalendarGrid
                      year={calYear}
                      month={calMonth}
                      workouts={calendarData.myWorkouts.map(w => ({
                        ...w,
                        workoutDate: w.workoutDate instanceof Date ? w.workoutDate.toISOString() : String(w.workoutDate),
                      }))}
                      label={me?.name || "나"}
                      color="#06b6d4"
                    />
                    <div className="w-px bg-border" />
                    <CalendarGrid
                      year={calYear}
                      month={calMonth}
                      workouts={calendarData.friendWorkouts.map(w => ({
                        ...w,
                        workoutDate: w.workoutDate instanceof Date ? w.workoutDate.toISOString() : String(w.workoutDate),
                      }))}
                      label={selectedFriend?.name || "친구"}
                      color="#8b5cf6"
                    />
                  </div>
                  <div className="mt-4 pt-4 border-t border-border grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-3 h-3 rounded-full bg-cyan-500" />
                        <span className="font-medium">{me?.name || "나"}</span>
                      </div>
                      <div className="text-muted-foreground text-xs">
                        {calendarData.myWorkouts.length}회 운동 · {calendarData.myWorkouts.reduce((s, w) => s + (w.distanceKm || 0), 0).toFixed(1)}km
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-3 h-3 rounded-full bg-purple-500" />
                        <span className="font-medium">{selectedFriend?.name || "친구"}</span>
                      </div>
                      <div className="text-muted-foreground text-xs">
                        {calendarData.friendWorkouts.length}회 운동 · {calendarData.friendWorkouts.reduce((s, w) => s + (w.distanceKm || 0), 0).toFixed(1)}km
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <div className="animate-spin w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">달력 데이터 로딩 중...</p>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {!selectedUserId && friends.length > 0 && (
        <div className="blueprint-card p-12 text-center">
          <div className="text-5xl mb-4">🤝</div>
          <h3 className="font-bold text-lg mb-2">비교할 친구를 선택하세요</h3>
          <p className="text-muted-foreground text-sm">위에서 친구를 선택하면 기록을 나란히 비교할 수 있습니다.</p>
        </div>
      )}
    </div>
  );
}
