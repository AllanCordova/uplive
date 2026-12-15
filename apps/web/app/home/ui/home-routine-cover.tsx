type HomeRoutineCoverProps = {
  name: string;
  coverUrl: string | null;
};

export function HomeRoutineCover({ name, coverUrl }: HomeRoutineCoverProps) {
  const initial = name.trim().charAt(0).toUpperCase() || "W";
  if (coverUrl) {
    return (
      <img
        src={coverUrl}
        alt=""
        className="h-20 w-20 shrink-0 rounded-xl bg-slate-50 object-cover"
      />
    );
  }
  return (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-xl font-semibold text-[#007aff]">
      {initial}
    </div>
  );
}
