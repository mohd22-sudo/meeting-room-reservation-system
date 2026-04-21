from app.tools.get_rooms import get_rooms_tool
from app.tools.get_my_bookings import get_my_bookings_tool
from app.tools.create_reservation import create_reservation_tool
from app.tools.cancel_reservation import cancel_reservation_tool
import httpx


async def detect_intent_node(state):
    message = state["message"].strip().lower()

    if "show rooms" in message or "list rooms" in message:
        return {**state, "intent": "get_rooms"}

    if "show my bookings" in message or "my bookings" in message or "my reservations" in message:
        return {**state, "intent": "get_my_bookings"}

    if message.startswith("book |"):
        return {**state, "intent": "create_reservation"}

    if message.startswith("cancel booking |"):
        return {**state, "intent": "cancel_reservation"}

    return {**state, "intent": "unknown"}


async def tool_node(state):
    intent = state["intent"]
    token = state["token"]
    message = state["message"]

    if intent == "get_rooms":
        result = await get_rooms_tool(token)
        return {**state, "result": result}

    if intent == "get_my_bookings":
        result = await get_my_bookings_tool(token)
        return {**state, "result": result}

    if intent == "create_reservation":
        try:
            # Format:
            # book | title | room_id | start_time | end_time
            parts = [part.strip() for part in message.split("|")]

            if len(parts) != 5:
                return {
                    **state,
                    "result": {
                        "error": "Use format: book | title | room_id | start_time | end_time"
                    },
                }

            _, title, room_id, start_time, end_time = parts

            payload = {
                "title": title,
                "room_id": int(room_id),
                "start_time": start_time,
                "end_time": end_time,
            }

            result = await create_reservation_tool(token, payload)
            return {**state, "result": result}

        except httpx.HTTPStatusError as e:
            try:
                error_detail = e.response.json().get("detail", "Booking failed.")
            except Exception:
                error_detail = "Booking failed."
            return {**state, "result": {"error": error_detail}}

        except Exception:
            return {**state, "result": {"error": "Invalid booking request format."}}

    if intent == "cancel_reservation":
        try:
            # Format:
            # cancel booking | reservation_id
            parts = [part.strip() for part in message.split("|")]

            if len(parts) != 2:
                return {
                    **state,
                    "result": {
                        "error": "Use format: cancel booking | reservation_id"
                    },
                }

            _, reservation_id = parts
            result = await cancel_reservation_tool(token, int(reservation_id))
            return {**state, "result": result}

        except httpx.HTTPStatusError as e:
            try:
                error_detail = e.response.json().get("detail", "Cancellation failed.")
            except Exception:
                error_detail = "Cancellation failed."
            return {**state, "result": {"error": error_detail}}

        except Exception:
            return {**state, "result": {"error": "Invalid cancellation request format."}}

    return {**state, "result": None}


async def respond_node(state):
    intent = state["intent"]
    result = state["result"]

    if intent == "get_rooms":
        if not result:
            return {**state, "reply": "I could not find any rooms."}

        room_names = [room["name"] for room in result]
        return {**state, "reply": f"Available rooms: {', '.join(room_names)}"}

    if intent == "get_my_bookings":
        if not result:
            return {**state, "reply": "You do not have any bookings yet."}

        booking_titles = [booking["title"] for booking in result]
        return {**state, "reply": f"Your bookings are: {', '.join(booking_titles)}"}

    if intent == "create_reservation":
        if result and result.get("error"):
            return {**state, "reply": f"Could not create reservation: {result['error']}"}

        return {
            **state,
            "reply": f"Reservation created successfully for '{result['title']}'."
        }

    if intent == "cancel_reservation":
        if result and result.get("error"):
            return {**state, "reply": f"Could not cancel reservation: {result['error']}"}

        return {
            **state,
            "reply": "Reservation cancelled successfully."
        }

    return {
        **state,
        "reply": (
            "Sorry, I could not understand your request. "
            "Try: 'show rooms', 'show my bookings', "
            "'book | title | room_id | start_time | end_time', "
            "or 'cancel booking | reservation_id'."
        ),
    }