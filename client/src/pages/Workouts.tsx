import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Trash2, Plus } from "lucide-react";

const WORKOUT_TYPES = [
  { value: "running", label: "러닝", icon: "🏃" },
  { value: "cycling", label: "사이클", icon: "🚴" },
  { value: "swimming", label: "수영", icon: "🏊" },
  { value: "strength", label: "근력 운동", icon: "💪" },
  { value: "yoga", label: "요가", icon: "🧘" },
  { value: "walking", label: "걷기", icon: "🚶" },
  { value: "other", label: "기타", icon: "🏋️" },
] as const;

type WorkoutType = typeof WORKOUT_TYPES[number]["value"];

export default function Workouts() {
  const utils = trpc.useUtils();
  const { data: workouts, isLoading } = trpc.workout.list.useQuery({ limit: 50 });
  const createWorkout = trpc.workout.create.useMutation({
    onSuccess: () => {
      utils.workout.list.invalidate();
      utils.workout.inRange.invalidate();
      setOpen(false);
      toast.success("운동이 기록되었습니다! 💪");
      resetForm();
    },
    onError: () => toast.error("저장 중 오류가 발생했습니다."),
  });
  const deleteWorkout = trpc.workout.delete.useMutation({
    onSuccess: () => {
      utils.workout.list.invalidate();
      toast.success("기록이 삭제되었습니다.");
    },
  });

  const [open, setOpen] = useState(false);
  const [workoutType, setWorkoutType] = useState<WorkoutType>("running");
  const [workoutDate, setWorkoutDate] = useState(new Date().toISOString().split("T")[0]);
  const [distanceKm, setDistanceKm] = useState("");
  const [durationMin, setDurationMin] = useState("");
  const [avgPace, setAvgPace] = useState("");
  const [avgHeartRate, setAvgHeartRate] = useState("");
  const [calories, setCalories] = useState("");
  const [elevationGain, setElevationGain] = useState("");
  const [notes, setNotes] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  const resetForm = () => {
    setWorkoutType("running");
    setWorkoutDate(new Date().toISOString().split("T")[0]);
    setDistanceKm(""); setDurationMin(""); setAvgPace("");
    setAvgHeartRate(""); setCalories(""); setElevationGain(""); setNotes("");
  };

  // Auto-calculate pace from distance and duration
  const handleDurationChange = (val: string) => {
    setDurationMin(val);
    if (distanceKm && val && workoutType === "running") {
      const paceMin = parseFloat(val) / parseFloat(distanceKm);
      const min = Math.floor(paceMin);
      const sec = Math.round((paceMin - min) * 60);
      setAvgPace(`${min}:${sec.toString().padStart(2, "0")}`);
    }
  };

  const handleSubmit = () => {
    if (!durationMin) { toast.error("운동 시간을 입력해주세요."); return; }
    createWorkout.mutate({
      workoutType,
      workoutDate: new Date(workoutDate).toISOString(),
      distanceKm: distanceKm ? parseFloat(distanceKm) : undefined,
      durationMin: parseFloat(durationMin),
      avgPace: avgPace || undefined,
      avgHeartRate: avgHeartRate ? parseInt(avgHeartRate) : undefined,
      calories: calories ? parseInt(calories) : undefined,
      elevationGain: elevationGain ? parseFloat(elevationGain) : undefined,
      notes: notes || undefined,
      isPublic,
    });
  };

  const needsDistance = ["running", "cycling", "swimming", "walking"].includes(workoutType);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="mono-label mb-1">WORKOUT LOG</div>
          <h1 className="text-3xl font-black">운동 기록</h1>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" />운동 기록 입력</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-black">운동 기록 입력</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-2">
              {/* Workout type */}
              <div>
                <Label className="mono-label mb-2 block">운동 종류</Label>
                <div className="grid grid-cols-4 gap-2">
                  {WORKOUT_TYPES.map((t) => (
                    <button key={t.value}
                      onClick={() => setWorkoutType(t.value)}
                      className={`p-2 rounded-lg border-2 text-center transition-all ${workoutType === t.value ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}>
                      <div className="text-xl">{t.icon}</div>
                      <div className="text-xs mt-1 font-medium">{t.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Date */}
              <div>
                <Label className="mono-label mb-2 block">날짜</Label>
                <Input type="date" value={workoutDate} onChange={(e) => setWorkoutDate(e.target.value)} />
              </div>

              {/* Distance & Duration */}
              <div className="grid grid-cols-2 gap-3">
                {needsDistance && (
                  <div>
                    <Label className="mono-label mb-2 block">거리 (km)</Label>
                    <Input type="number" step="0.01" placeholder="10.0" value={distanceKm}
                      onChange={(e) => setDistanceKm(e.target.value)} />
                  </div>
                )}
                <div className={needsDistance ? "" : "col-span-2"}>
                  <Label className="mono-label mb-2 block">시간 (분)</Label>
                  <Input type="number" placeholder="60" value={durationMin}
                    onChange={(e) => handleDurationChange(e.target.value)} />
                </div>
              </div>

              {/* Pace (running only) */}
              {workoutType === "running" && (
                <div>
                  <Label className="mono-label mb-2 block">페이스 (mm:ss/km)</Label>
                  <Input placeholder="5:30" value={avgPace} onChange={(e) => setAvgPace(e.target.value)} />
                  <p className="text-xs text-muted-foreground mt-1">거리와 시간 입력 시 자동 계산됩니다</p>
                </div>
              )}

              {/* HR & Calories */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="mono-label mb-2 block">평균 심박수 (bpm)</Label>
                  <Input type="number" placeholder="150" value={avgHeartRate}
                    onChange={(e) => setAvgHeartRate(e.target.value)} />
                </div>
                <div>
                  <Label className="mono-label mb-2 block">칼로리 (kcal)</Label>
                  <Input type="number" placeholder="500" value={calories}
                    onChange={(e) => setCalories(e.target.value)} />
                </div>
              </div>

              {/* Elevation */}
              {["running", "cycling", "walking"].includes(workoutType) && (
                <div>
                  <Label className="mono-label mb-2 block">고도 상승 (m)</Label>
                  <Input type="number" placeholder="100" value={elevationGain}
                    onChange={(e) => setElevationGain(e.target.value)} />
                </div>
              )}

              {/* Notes */}
              <div>
                <Label className="mono-label mb-2 block">메모</Label>
                <Textarea placeholder="오늘 훈련 메모..." value={notes}
                  onChange={(e) => setNotes(e.target.value)} rows={3} />
              </div>

              {/* Public toggle */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <input type="checkbox" id="isPublic" checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  className="w-4 h-4 accent-primary" />
                <label htmlFor="isPublic" className="text-sm cursor-pointer">
                  소셜 피드에 공개 (다른 사용자가 볼 수 있음)
                </label>
              </div>

              <Button className="w-full" onClick={handleSubmit} disabled={createWorkout.isPending}>
                {createWorkout.isPending ? "저장 중..." : "기록 저장"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Workout list */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="blueprint-card p-5 animate-pulse">
              <div className="h-4 bg-muted rounded w-1/3 mb-2" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : workouts && workouts.length > 0 ? (
        <div className="space-y-3">
          {workouts.map((w) => {
            const typeInfo = WORKOUT_TYPES.find(t => t.value === w.workoutType);
            return (
              <div key={w.id} className="blueprint-card p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">{typeInfo?.icon}</div>
                    <div>
                      <div className="font-bold">{typeInfo?.label}</div>
                      <div className="mono-label">
                        {format(new Date(w.workoutDate), "yyyy년 M월 d일 EEEE", { locale: ko })}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteWorkout.mutate({ id: w.id })}
                    className="text-muted-foreground hover:text-destructive transition-colors p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-4 mt-4">
                  {w.distanceKm && (
                    <div>
                      <div className="mono-label">거리</div>
                      <div className="font-bold text-lg" style={{ color: "var(--cyan)" }}>{w.distanceKm} km</div>
                    </div>
                  )}
                  <div>
                    <div className="mono-label">시간</div>
                    <div className="font-bold text-lg">{w.durationMin} 분</div>
                  </div>
                  {w.avgPace && (
                    <div>
                      <div className="mono-label">페이스</div>
                      <div className="font-bold text-lg">{w.avgPace} /km</div>
                    </div>
                  )}
                  {w.avgHeartRate && (
                    <div>
                      <div className="mono-label">심박수</div>
                      <div className="font-bold text-lg">{w.avgHeartRate} bpm</div>
                    </div>
                  )}
                  {w.calories && (
                    <div>
                      <div className="mono-label">칼로리</div>
                      <div className="font-bold text-lg">{w.calories} kcal</div>
                    </div>
                  )}
                </div>

                {w.notes && (
                  <div className="mt-3 p-3 rounded-lg bg-muted/50 text-sm text-muted-foreground">
                    {w.notes}
                  </div>
                )}

                {!w.isPublic && (
                  <div className="mt-2 mono-label text-muted-foreground/50">🔒 비공개</div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="blueprint-card p-12 text-center">
          <div className="text-5xl mb-4">🏃</div>
          <h3 className="font-bold text-lg mb-2">아직 운동 기록이 없습니다</h3>
          <p className="text-muted-foreground text-sm mb-4">첫 번째 운동을 기록해보세요!</p>
          <Button onClick={() => setOpen(true)}>운동 기록 입력</Button>
        </div>
      )}
    </div>
  );
}
