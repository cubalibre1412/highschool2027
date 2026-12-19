import type { ViewType } from '../types';

export function JourneySteps({ view, onNavigate }: { view: ViewType; onNavigate: (view: ViewType) => void }) {
  const current = view === 'universities' || view === 'majors' ? 0 : view === 'wishlist' ? 2 : 1;
  return <nav aria-label="학교 선택 단계" className="mb-4 grid grid-cols-3 gap-1 rounded-2xl border border-[#ebdcc9] bg-white p-1 text-center text-xs sm:text-sm">
    {(['전공 찾기', '과목·학교 비교', '내 지망표'] as const).map((label, index) => <button key={label} type="button"
      aria-current={current === index ? 'step' : undefined} onClick={() => onNavigate((['universities', 'courses', 'wishlist'] as ViewType[])[index])}
      className={`min-h-11 rounded-xl px-1 font-semibold ${current === index ? 'bg-[#fff0dc] text-[#793a00]' : 'text-[#78634d] hover:bg-[#faf5ee]'}`}>
      <span className="mr-1">{index + 1}</span>{label}</button>)}
  </nav>;
}
