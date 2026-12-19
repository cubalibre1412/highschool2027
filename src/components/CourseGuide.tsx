export function CourseGuide() {
  return (
    <details className="rounded-2xl border border-[#ebdcc9] bg-white">
      <summary className="min-h-11 cursor-pointer break-keep px-4 py-3 text-sm font-bold text-[#261d13] sm:px-5">과목표 읽는 법</summary>
      <div className="space-y-3 break-keep px-4 pb-4 text-pretty text-sm leading-relaxed text-[#594734] sm:px-5">
        <p>교육과정표(편제표)는 3년 동안 어느 학기에 어떤 과목을 몇 학점 듣는지 보여줘요. 2027학년도 입학생용 자료인지 먼저 확인해 보세요.</p>
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>학기와 학점</strong> · ‘2-1’은 2학년 1학기, 과목 옆 ‘3’은 3학점을 뜻해요.</li>
          <li><strong>학교 지정과 학생 선택</strong> · 학교 지정 과목은 해당 학교 학생이 필수로 배우고, 학생 선택 과목은 정해진 묶음 안에서 골라요.</li>
          <li><strong>‘택3’의 뜻</strong> · 한 묶음에 과목이 8개 있고 ‘택3’이라고 적혀 있으면, 그중 3개를 골라요. 듣고 싶은 과목들을 함께 고를 수 있는지도 확인하세요.</li>
          <li><strong>‘음악↔미술’의 뜻</strong> · 학기를 나누어 번갈아 배우도록 편성한 표시예요. 학교 안내에서 각 학기에 듣는 과목을 확인하세요.</li>
        </ul>
        <p className="text-xs text-[#7e6954]">참고 · 경기 고교학점제 안내 연수 자료 16~18쪽, 「부모, 학부모가 되다」 14쪽</p>
        <a href="/parents-guide-2027.pdf#page=15" target="_blank" rel="noopener noreferrer" className="inline-block min-h-11 py-2 font-semibold text-[#793a00] underline underline-offset-2">학부모 안내서 원문 보기 ↗</a>
      </div>
    </details>
  );
}
