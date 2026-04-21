export interface Room {
  id: number;
  name: string;
  capacity: number;
  equipment?: string | null;
  location?: string | null;
  is_active: boolean;
}