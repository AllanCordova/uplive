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
        className="h-20 w-20 shrink-0 rounded-xl bg-[#fafafa] object-cover"
      />
    );
  }
  return (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#e6f4ff] text-xl font-semibold text-[#1677ff]">
      {initial}
    </div>
  );
}
