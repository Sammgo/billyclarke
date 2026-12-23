// To add a photograph:
//   1. Put the image file in /public/photos  (e.g. public/photos/thames.jpg)
//   2. Add an entry below with src: '/photos/thames.jpg'
// Entries without a src show a tonal placeholder, so the layout can be previewed.

export type Photo = {
  id: string;
  title: string;
  place?: string;
  year?: string;
  src?: string;
  /** width / height, used to lay out the grid before images load */
  ratio: number;
  /** placeholder tone, only used when src is missing */
  tone?: string;
};

export const photos: Photo[] = [
  { id: 'p1', title: 'Founder’s, November', place: 'Egham', year: '2024', ratio: 4 / 5, tone: '#8a7f70' },
  { id: 'p2', title: 'Low tide', place: 'Southbank', year: '2025', ratio: 3 / 2, tone: '#5f6a6d' },
  { id: 'p3', title: 'Reading room', place: 'Bloomsbury', year: '2026', ratio: 2 / 3, tone: '#a39a8b' },
  { id: 'p4', title: 'After rain', place: 'Gordon Square', year: '2026', ratio: 1, tone: '#4d4a45' },
  { id: 'p5', title: 'Window, late', place: 'King’s Cross', year: '2025', ratio: 3 / 4, tone: '#76695c' },
  { id: 'p6', title: 'The long field', place: 'Runnymede', year: '2024', ratio: 16 / 9, tone: '#6f7564' },
  { id: 'p7', title: 'Portrait of R.', place: 'London', year: '2026', ratio: 4 / 5, tone: '#9b8670' },
  { id: 'p8', title: 'Staircase', place: 'Senate House', year: '2026', ratio: 2 / 3, tone: '#3f3d3a' },
];
