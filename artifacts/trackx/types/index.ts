export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Investment {
  id: string;
  name: string;
  date: string;
  circleNumbers: number[];
  categoryId: string;
  notes?: string;
  referenceLink?: string;
  photoUri?: string;
  createdAt: number;
}

export const TOTAL_CIRCLES = 10000;
export const RUPEES_PER_CIRCLE = 1000;
