export type MenuItem = {
  id?: number;
  date: string;
  main_course?: string;
  main_dish?: string;
  side_dish: string;
  salad: string;
  dessert: string;
};

export interface HistoryItem {
  ra: string;
  name: string;
  consumed: boolean;
  presence: boolean;
}
