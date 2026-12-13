import { site } from './site';

export interface ResultStory {
  id: string;
  approved: boolean;
  name: string;
  title: string;
  story: string;
  period: string;
  objective: string;
  evolution: string;
  /** Identify whether the case comes from Lucas's prior practice or LUCAND. */
  origin: string;
  /** Optional approved local image filename, e.g. case-001.webp. */
  photo?: string;
  photoAlt?: string;
}

const stories: ResultStory[] = [];
export const approvedResults = stories.filter(story => story.approved);
export const showResults = site.preview || approvedResults.length > 0;
export const resultsChapterOffset = showResults ? 1 : 0;
export const chapterNumber = (base: number) => String(base + resultsChapterOffset).padStart(2, '0');
