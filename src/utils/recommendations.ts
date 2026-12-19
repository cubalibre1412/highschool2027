import type { SavedMajor } from './pathway';
import { subjectKey } from './pathway';

export interface SubjectRecommendation {
  row: number;
  region: string;
  location: string;
  university: string;
  group: string;
  unit: string;
  core: string;
  recommended: string;
  guidance: string;
  notes: string;
}

export interface RepresentativeSubjects {
  row: number;
  field: string;
  unit: string;
  entries: { label: string; text: string }[];
}

export interface RecommendationData {
  year: string;
  source: string;
  fieldNote: string;
  definitions: string;
  universities: SubjectRecommendation[];
  fields: RepresentativeSubjects[];
}

const universityNames: Record<string, string> = {
  서울대학교: '서울대', 서강대학교: '서강대', 경희대학교: '경희대', 동국대학교: '동국대',
  건국대학교: '건국대', 연세대학교: '연세대', 성균관대학교: '성균관대', 광운대학교: '광운대',
  숙명여자대학교: '숙명여대', 한양대학교: '한양대', 중앙대학교: '중앙대', 고려대학교: '고려대',
  숭실대학교: '숭실대', 서울여자대학교: '서울여대', 한국외국어대학교: '한국외대', 서울시립대학교: '서울시립대',
};

export function recommendationSearchKey(value: string) {
  let result = value;
  for (const [name, short] of Object.entries(universityNames)) result = result.replaceAll(name, short);
  return subjectKey(result.replace(/대학교/g, '대'));
}

export function recommendationsForMajor(data: RecommendationData | null, major: SavedMajor | undefined) {
  if (!data || !major) return [];
  const university = universityNames[major.university] ?? major.university;
  const rows = data.universities.filter((row) => subjectKey(row.university) === subjectKey(university));
  const exact = rows.filter((row) => subjectKey(row.unit) === subjectKey(major.name));
  if (exact.length) return exact;
  return major.college ? rows.filter((row) => subjectKey(row.unit) === subjectKey(major.college)) : [];
}

// Only names explicitly present in the guidance become course comparison shortcuts.
// Broad areas and alternatives remain visible in the original wording.
export function recommendationSubjects(rows: SubjectRecommendation[], courses: string[]) {
  const texts = rows.map((row) => [row.core, row.recommended, row.guidance, row.notes].join(' ').normalize('NFKC'));
  return courses.filter((course) => {
    const escaped = course.normalize('NFKC').trim().split(/\s+/)
      .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*');
    const pattern = new RegExp('(?<![\\p{L}\\p{N}])' + escaped + '(?![\\p{L}\\p{N}])', 'u');
    return texts.some((text) => pattern.test(text));
  });
}
