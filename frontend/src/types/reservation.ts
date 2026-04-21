export interface ReservationPayload {
  title: string;
  room_id: number;
  start_time: string;
  end_time: string;
}

export interface Reservation {
  id: number;
  title: string;
  user_id: number;
  room_id: number;
  start_time: string;
  end_time: string;
  status: string;
}