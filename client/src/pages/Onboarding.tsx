import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

const EMOJIS = ["🏃", "🏅", "🔥", "⚡", "💪", "🎯", "🦅", "🐆", "🌟", "🚀"];
const COLORS = [
  "#06b6d4", "#ec4899", "#10b981", "#f59e0b",
  "#8b5cf6", "#ef4444", "#3b82f6", "#84cc16",
];

const LEVELS = [
  { value: "beginner", label: "초급", desc: "주 1-2회, 5km 이하" },
  { value: "intermediate", label: "중급", desc: "주 3-4회, 10-21km" },
  { value: "advanced", label: "고급", desc: "주 5회 이상, 하프/풀 경험" },
] as const;

const DISTANCES = [
  { value: 5, label: "5km" },
  { value: 10, label: "10km" },
  { value: 21.0975, label: "하프 마라톤" },
  { value: 42.195, label: "풀 마라톤" },
];

export default function Onboarding() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(1);

  // Step 1: Avatar
  const [emoji, setEmoji] = useState("🏃");
  const [color, setColor] = useState("#06b6d4");

  // Step 2: Body info
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [currentPace, setCurrentPace] = useState("");
  const [maxDistance, setMaxDistance] = useState("");

  // Step 3: Race goal
  const [raceName, setRaceName] = useState("");
  const [raceDate, setRaceDate] = useState("");
  const [raceDistance, setRaceDistance] = useState(42.195);
  const [targetTime, setTargetTime] = useState("");
  const [trainingLevel, setTrainingLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [weeklyGoalKm, setWeeklyGoalKm] = useState("30");

  const updateProfile = trpc.profile.update.useMutation();
  const createRace = trpc.race.create.useMutation();

  const handleFinish = async () => {
    try {
      // Create race if provided
      let raceId: number | undefined;
      if (raceName && raceDate) {
        await createRace.mutateAsync({
          name: raceName,
          raceDate,
          distance: raceDistance,
          targetTime: targetTime || undefined,
          isParticipating: true,
        });
      }

      await updateProfile.mutateAsync({
        avatarEmoji: emoji,
        avatarColor: color,
        height: height ? parseFloat(height) : undefined,
        weight: weight ? parseFloat(weight) : undefined,
        currentPace: currentPace || undefined,
        maxDistance: maxDistance ? parseFloat(maxDistance) : undefined,
        trainingLevel,
        targetFinishTime: targetTime || undefined,
        weeklyGoalKm: weeklyGoalKm ? parseFloat(weeklyGoalKm) : undefined,
        onboardingCompleted: true,
      });

      toast.success("설정 완료! 훈련을 시작해봅시다 🏃");
      setLocation("/dashboard");
    } catch (e) {
      toast.error("저장 중 오류가 발생했습니다.");
    }
  };

  const totalSteps = 3;

  return (
    <div className="min-h-screen blueprint-bg flex items-center justify-center p-4">
      {/* Geometric decorations */}
      <div className="fixed top-10 right-10 w-48 h-48 rounded-full border-2 opacity-10" style={{ borderColor: "var(--cyan)" }} />
      <div className="fixed bottom-20 left-10 w-32 h-32 rounded-full border opacity-10" style={{ borderColor: "var(--pink)" }} />
      <div className="fixed top-1/4 left-8 mono-label opacity-15 text-xs">pace = 60/speed</div>
      <div className="fixed bottom-1/4 right-8 mono-label opacity-15 text-xs">HR_max = 220 - age</div>

      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div key={i} className="flex-1 h-1 rounded-full transition-all duration-300"
              style={{ backgroundColor: i < step ? "var(--cyan)" : "var(--border)" }} />
          ))}
        </div>

        <div className="blueprint-card p-8">
          {/* Step 1: Avatar */}
          {step === 1 && (
            <div>
              <div className="mono-label mb-2">STEP 01 / 03</div>
              <h2 className="text-2xl font-black mb-1">아이디 아이콘 설정</h2>
              <p className="text-muted-foreground text-sm mb-8">나를 표현할 이모지와 색상을 선택하세요.</p>

              <div className="flex justify-center mb-8">
                <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl border-4"
                  style={{ backgroundColor: color + "22", borderColor: color }}>
                  {emoji}
                </div>
              </div>

              <div className="mb-6">
                <Label className="mono-label mb-3 block">이모지 선택</Label>
                <div className="grid grid-cols-5 gap-2">
                  {EMOJIS.map((e) => (
                    <button key={e}
                      onClick={() => setEmoji(e)}
                      className={`text-2xl p-3 rounded-lg border-2 transition-all ${emoji === e ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-8">
                <Label className="mono-label mb-3 block">색상 선택</Label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map((c) => (
                    <button key={c}
                      onClick={() => setColor(c)}
                      className={`w-10 h-10 rounded-full border-4 transition-all ${color === c ? "border-foreground scale-110" : "border-transparent"}`}
                      style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>

              <Button className="w-full" onClick={() => setStep(2)}>다음 →</Button>
            </div>
          )}

          {/* Step 2: Body info */}
          {step === 2 && (
            <div>
              <div className="mono-label mb-2">STEP 02 / 03</div>
              <h2 className="text-2xl font-black mb-1">신체 정보 입력</h2>
              <p className="text-muted-foreground text-sm mb-8">AI 코치가 최적의 계획을 세우는 데 활용됩니다.</p>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <Label className="mono-label mb-2 block">키 (cm)</Label>
                  <Input type="number" placeholder="170" value={height} onChange={(e) => setHeight(e.target.value)} />
                </div>
                <div>
                  <Label className="mono-label mb-2 block">몸무게 (kg)</Label>
                  <Input type="number" placeholder="65" value={weight} onChange={(e) => setWeight(e.target.value)} />
                </div>
              </div>

              <div className="mb-4">
                <Label className="mono-label mb-2 block">현재 페이스 (mm:ss/km)</Label>
                <Input placeholder="예: 5:30" value={currentPace} onChange={(e) => setCurrentPace(e.target.value)} />
                <p className="text-xs text-muted-foreground mt-1">1km를 달리는 데 걸리는 시간 (분:초)</p>
              </div>

              <div className="mb-8">
                <Label className="mono-label mb-2 block">최대 뛰어본 거리 (km)</Label>
                <Input type="number" placeholder="10" value={maxDistance} onChange={(e) => setMaxDistance(e.target.value)} />
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1">← 이전</Button>
                <Button onClick={() => setStep(3)} className="flex-1">다음 →</Button>
              </div>
            </div>
          )}

          {/* Step 3: Race goal */}
          {step === 3 && (
            <div>
              <div className="mono-label mb-2">STEP 03 / 03</div>
              <h2 className="text-2xl font-black mb-1">목표 대회 & 훈련 수준</h2>
              <p className="text-muted-foreground text-sm mb-8">목표를 설정하면 AI가 맞춤 훈련 계획을 생성합니다.</p>

              <div className="mb-4">
                <Label className="mono-label mb-2 block">목표 대회명</Label>
                <Input placeholder="예: 서울 국제 마라톤 2025" value={raceName} onChange={(e) => setRaceName(e.target.value)} />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <Label className="mono-label mb-2 block">대회 날짜</Label>
                  <Input type="date" value={raceDate} onChange={(e) => setRaceDate(e.target.value)} />
                </div>
                <div>
                  <Label className="mono-label mb-2 block">목표 완주 시간</Label>
                  <Input placeholder="예: 4:30:00" value={targetTime} onChange={(e) => setTargetTime(e.target.value)} />
                </div>
              </div>

              <div className="mb-4">
                <Label className="mono-label mb-3 block">대회 거리</Label>
                <div className="grid grid-cols-4 gap-2">
                  {DISTANCES.map((d) => (
                    <button key={d.value}
                      onClick={() => setRaceDistance(d.value)}
                      className={`p-2 rounded-lg border-2 text-sm font-medium transition-all ${raceDistance === d.value ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/50"}`}>
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <Label className="mono-label mb-3 block">현재 훈련 수준</Label>
                <div className="grid grid-cols-3 gap-2">
                  {LEVELS.map((l) => (
                    <button key={l.value}
                      onClick={() => setTrainingLevel(l.value)}
                      className={`p-3 rounded-lg border-2 text-left transition-all ${trainingLevel === l.value ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}>
                      <div className="font-semibold text-sm">{l.label}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{l.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-8">
                <Label className="mono-label mb-2 block">주간 목표 거리 (km)</Label>
                <Input type="number" placeholder="30" value={weeklyGoalKm} onChange={(e) => setWeeklyGoalKm(e.target.value)} />
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1">← 이전</Button>
                <Button onClick={handleFinish} className="flex-1" disabled={updateProfile.isPending || createRace.isPending}>
                  {updateProfile.isPending ? "저장 중..." : "훈련 시작! 🏃"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
