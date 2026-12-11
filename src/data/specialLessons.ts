import { SPECIAL_LESSONS_PART1 } from './specialLessonsPart1';
import { SPECIAL_LESSONS_PART2 } from './specialLessonsPart2';
import { SpecialLesson } from '../types';

export const SPECIAL_LESSONS: SpecialLesson[] = [
  ...SPECIAL_LESSONS_PART1,
  ...SPECIAL_LESSONS_PART2
];
