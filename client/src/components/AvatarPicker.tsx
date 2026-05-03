/**
 * AvatarPicker — 두 가지 아이콘 선택 방식
 * 1. 유명 마라토너 캐릭터 선택 (AI 생성 이미지)
 * 2. 본인 사진 업로드
 */
import React, { useRef, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Upload, User, Star } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ── 유명 마라토너 캐릭터 데이터 ─────────────────────────────────────────────
export const RUNNER_CHARACTERS = [
  {
    id: "kipchoge",
    name: "엘리우드 킵초게",
    country: "🇰🇪 케냐",
    title: "서브2 마라토너",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663593695292/gchDMVCyzJ6MGoxKheLa2z/kipchoge-Tw8D5kMe7gDeLovrqsfiv8.webp",
  },
  {
    id: "gebrselassie",
    name: "하일레 게브르셀라시에",
    country: "🇪🇹 에티오피아",
    title: "2시간 3분대 전설",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663593695292/gchDMVCyzJ6MGoxKheLa2z/gebrselassie-H5Tn9eAMdrCoSE4hwxZZoj.webp",
  },
  {
    id: "radcliffe",
    name: "파울라 래드클리프",
    country: "🇬🇧 영국",
    title: "여자 세계기록 보유",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663593695292/gchDMVCyzJ6MGoxKheLa2z/radcliffe-NtNnTxkaUob7mKP4Tb5fMN.webp",
  },
  {
    id: "hwang_young_cho",
    name: "황영조",
    country: "🇰🇷 한국",
    title: "바르셀로나 올림픽 금메달",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663593695292/gchDMVCyzJ6MGoxKheLa2z/hwang_young_cho-feVdT3NeLAj64WmGnDu6Ak.webp",
  },
  {
    id: "lee_bong_ju",
    name: "이봉주",
    country: "🇰🇷 한국",
    title: "아시아 마라톤 영웅",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663593695292/gchDMVCyzJ6MGoxKheLa2z/lee_bong_ju-Vvb4Y6PpdjAFUREapG34pf.webp",
  },
  {
    id: "kosgei",
    name: "브리지드 코스게이",
    country: "🇰🇪 케냐",
    title: "여자 세계기록 경신",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663593695292/gchDMVCyzJ6MGoxKheLa2z/kosgei-dr8oj82LWFRo6rdadSf3Uu.webp",
  },
  {
    id: "keitany",
    name: "메리 케이타니",
    country: "🇰🇪 케냐",
    title: "런던·뉴욕 마라톤 챔피언",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663593695292/gchDMVCyzJ6MGoxKheLa2z/keitany-9bLZEdLHk2AhrWZtoZEHL3.webp",
  },
  {
    id: "ndereba",
    name: "캐서린 은데레바",
    country: "🇰🇪 케냐",
    title: "4회 보스턴 마라톤 우승",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663593695292/gchDMVCyzJ6MGoxKheLa2z/ndereba-niqoGq3zSMp7G7rtzZsE8p.webp",
  },
  {
    id: "kimetto",
    name: "데니스 키메토",
    country: "🇰🇪 케냐",
    title: "베를린 세계기록 수립",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663593695292/gchDMVCyzJ6MGoxKheLa2z/kimetto-fDFwLqwbU7arnbcyEzXs89.webp",
  },
  {
    id: "desisa",
    name: "레미 데시사",
    country: "🇪🇹 에티오피아",
    title: "보스턴·뉴욕 챔피언",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663593695292/gchDMVCyzJ6MGoxKheLa2z/desisa-fnHaFWuDMvjJLNAzMHTes9.webp",
  },
  {
    id: "cherono",
    name: "로렌스 체로노",
    country: "🇰🇪 케냐",
    title: "보스턴 마라톤 챔피언",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663593695292/gchDMVCyzJ6MGoxKheLa2z/cherono-WmwTFnFJXDZGHWp8SsXSp2.webp",
  },
  {
    id: "soh_yun",
    name: "소 유리",
    country: "🇯🇵 일본",
    title: "일본 여자 마라톤 스타",
    url: "https://d2xsxph8kpxj0f.cloudfront.net/310519663593695292/gchDMVCyzJ6MGoxKheLa2z/soh_yun-2apjSj3LDoJhWJDkLCgbxt.webp",
  },
];

// ── AvatarDisplay 컴포넌트 (공통 아바타 렌더링) ──────────────────────────────
interface AvatarDisplayProps {
  avatarImageUrl?: string | null;
  avatarEmoji?: string;
  avatarColor?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export function AvatarDisplay({
  avatarImageUrl,
  avatarEmoji = "🏃",
  avatarColor = "#06b6d4",
  size = "md",
  className,
}: AvatarDisplayProps) {
  const sizeClasses = {
    sm: "w-8 h-8 text-base",
    md: "w-10 h-10 text-lg",
    lg: "w-16 h-16 text-3xl",
    xl: "w-24 h-24 text-5xl",
  };

  return (
    <Avatar
      className={cn(sizeClasses[size], "ring-2 ring-offset-1", className)}
      style={{ borderColor: avatarColor } as React.CSSProperties}
    >
      {avatarImageUrl ? (
        <AvatarImage src={avatarImageUrl} alt="avatar" className="object-cover" />
      ) : null}
      <AvatarFallback
        className="text-center flex items-center justify-center"
        style={{ backgroundColor: `${avatarColor}22`, borderColor: avatarColor }}
      >
        <span>{avatarEmoji}</span>
      </AvatarFallback>
    </Avatar>
  );
}

// ── AvatarPicker 컴포넌트 ────────────────────────────────────────────────────
interface AvatarPickerProps {
  currentImageUrl?: string | null;
  currentEmoji?: string;
  currentColor?: string;
  onImageChange?: (url: string) => void;
  onEmojiChange?: (emoji: string) => void;
  onColorChange?: (color: string) => void;
}

export function AvatarPicker({
  currentImageUrl,
  currentEmoji = "🏃",
  currentColor = "#06b6d4",
  onImageChange,
  onEmojiChange,
  onColorChange,
}: AvatarPickerProps) {
  const [tab, setTab] = useState<"character" | "upload">("character");
  const [selectedCharId, setSelectedCharId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentImageUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = trpc.avatar.upload.useMutation({
    onSuccess: (data) => {
      setPreviewUrl(data.url);
      onImageChange?.(data.url);
      toast.success("프로필 사진이 업로드되었습니다!");
    },
    onError: () => {
      toast.error("업로드에 실패했습니다. 다시 시도해주세요.");
    },
    onSettled: () => setUploading(false),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("5MB 이하의 이미지만 업로드할 수 있습니다.");
      return;
    }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setPreviewUrl(dataUrl);
      uploadMutation.mutate({ dataUrl, mimeType: file.type });
    };
    reader.readAsDataURL(file);
  };

  const handleCharacterSelect = (char: typeof RUNNER_CHARACTERS[0]) => {
    setSelectedCharId(char.id);
    setPreviewUrl(char.url);
    onImageChange?.(char.url);
    // Also update profile immediately
    onEmojiChange?.("🏃");
  };

  return (
    <div className="space-y-4">
      {/* Current Avatar Preview */}
      <div className="flex justify-center">
        <div className="relative">
          <AvatarDisplay
            avatarImageUrl={previewUrl}
            avatarEmoji={currentEmoji}
            avatarColor={currentColor}
            size="xl"
          />
          {previewUrl && (
            <button
              onClick={() => {
                setPreviewUrl(null);
                setSelectedCharId(null);
                onImageChange?.("");
              }}
              className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-600"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {/* Tab Selector */}
      <div className="flex rounded-lg border border-border overflow-hidden">
        <button
          onClick={() => setTab("character")}
          className={cn(
            "flex-1 py-2 px-3 text-sm font-medium flex items-center justify-center gap-1.5 transition-colors",
            tab === "character"
              ? "bg-[var(--cyan)] text-white"
              : "bg-background text-muted-foreground hover:bg-muted"
          )}
        >
          <Star className="w-3.5 h-3.5" />
          유명 마라토너
        </button>
        <button
          onClick={() => setTab("upload")}
          className={cn(
            "flex-1 py-2 px-3 text-sm font-medium flex items-center justify-center gap-1.5 transition-colors",
            tab === "upload"
              ? "bg-[var(--cyan)] text-white"
              : "bg-background text-muted-foreground hover:bg-muted"
          )}
        >
          <Upload className="w-3.5 h-3.5" />
          내 사진 업로드
        </button>
      </div>

      {/* Character Selection Tab */}
      {tab === "character" && (
        <div>
          <p className="text-xs text-muted-foreground mb-3 mono-label">
            국내외 유명 마라토너 캐릭터를 선택하세요
          </p>
          <div className="grid grid-cols-4 gap-2">
            {RUNNER_CHARACTERS.map((char) => (
              <button
                key={char.id}
                onClick={() => handleCharacterSelect(char)}
                className={cn(
                  "group flex flex-col items-center gap-1 p-2 rounded-lg border transition-all hover:border-[var(--cyan)]",
                  selectedCharId === char.id || previewUrl === char.url
                    ? "border-[var(--cyan)] bg-[var(--cyan)]/10 ring-1 ring-[var(--cyan)]"
                    : "border-border bg-background"
                )}
                title={`${char.name} — ${char.title}`}
              >
                <img
                  src={char.url}
                  alt={char.name}
                  className="w-14 h-14 rounded-full object-cover"
                  loading="lazy"
                />
                <span className="text-[10px] text-center text-muted-foreground leading-tight line-clamp-1 w-full">
                  {char.name}
                </span>
                <span className="text-[9px] text-center text-muted-foreground/70 leading-tight line-clamp-1 w-full">
                  {char.country}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Photo Upload Tab */}
      {tab === "upload" && (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground mono-label">
            본인 사진을 업로드하세요 (최대 5MB, JPG/PNG)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="w-full border-dashed border-[var(--cyan)] text-[var(--cyan)] hover:bg-[var(--cyan)]/10"
          >
            {uploading ? (
              <>
                <div className="w-4 h-4 border-2 border-[var(--cyan)] border-t-transparent rounded-full animate-spin mr-2" />
                업로드 중...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                사진 선택하기
              </>
            )}
          </Button>
          {previewUrl && tab === "upload" && (
            <div className="flex justify-center">
              <img
                src={previewUrl}
                alt="preview"
                className="w-24 h-24 rounded-full object-cover ring-2 ring-[var(--cyan)]"
              />
            </div>
          )}
          <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg">
            <User className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground">
              얼굴이 잘 보이는 정면 사진을 사용하면 다른 선수들이 쉽게 알아볼 수 있습니다.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
