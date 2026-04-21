import api from "./axios";
import type { ReservationPayload, Reservation } from "../types/reservation";

export async function createReservation(payload: ReservationPayload): Promise<Reservation> {
  const response = await api.post("/reservations/", payload);
  return response.data;
}

export async function getMyReservations(): Promise<Reservation[]> {
  const response = await api.get("/reservations/me");
  return response.data;
}

export async function updateReservation(
  reservationId: number,
  payload: { title: string; start_time: string; end_time: string }
): Promise<Reservation> {
  const response = await api.put(`/reservations/${reservationId}`, payload);
  return response.data;
}

export async function cancelReservation(reservationId: number): Promise<{ message: string }> {
  const response = await api.delete(`/reservations/${reservationId}`);
  return response.data;
}