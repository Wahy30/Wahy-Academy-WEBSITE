export default function HeroSkeleton() {
  return (
    <section className="relative min-h-[90vh] bg-[#0F3D36]/90 flex items-center overflow-hidden animate-pulse">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 w-full py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="h-5 w-48 bg-white/20 rounded-full" />
            <div className="space-y-3">
              <div className="h-12 w-full bg-white/20 rounded-xl" />
              <div className="h-12 w-4/5 bg-white/20 rounded-xl" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-full bg-white/10 rounded-lg" />
              <div className="h-4 w-5/6 bg-white/10 rounded-lg" />
              <div className="h-4 w-4/5 bg-white/10 rounded-lg" />
            </div>
            <div className="flex gap-4">
              <div className="h-12 w-36 bg-white/20 rounded-[12px]" />
              <div className="h-12 w-36 bg-white/10 rounded-[12px]" />
            </div>
          </div>
          <div className="hidden lg:flex justify-center">
            <div className="w-80 h-80 rounded-full bg-white/10" />
          </div>
        </div>
      </div>
    </section>
  );
}
