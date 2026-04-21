import api from "./axios";
import type { Room } from "../types/room";

export interface CreateRoomPayload {
  name: string;
  capacity: number;
  equipment?: string;
  location?: string;
}

export interface UpdateRoomPayload {
  name?: string;
  capacity?: number;
  equipment?: string;
  location?: string;
  is_active?: boolean;
}

export async function getRooms(): Promise<Room[]> {
  const response = await api.get("/rooms/");
  return response.data;
}

export async function createRoom(payload: CreateRoomPayload): Promise<Room> {
  const response = await api.post("/rooms/", payload);
  return response.data;
}

export async function updateRoom(roomId: number, payload: UpdateRoomPayload): Promise<Room> {
  const response = await api.put(`/rooms/${roomId}`, payload);
  return response.data;
}

export async function deleteRoom(roomId: number): Promise<{ message: string }> {
  const response = await api.delete(`/rooms/${roomId}`);
  return response.data;
}

export interface RoomCalendarEvent {
  id: number;
  title: string;
  start: string;
  end: string;
  status: string;
  owner_name?: string;
  owner_email?: string;
}

export async function getRoomReservations(roomId: number): Promise<RoomCalendarEvent[]> {
  const response = await api.get(`/rooms/${roomId}/reservations`);
  return response.data;
}