import httpx

BACKEND_URL = "http://127.0.0.1:8000"


async def cancel_reservation_tool(token: str, reservation_id: int) -> dict:
    headers = {"Authorization": f"Bearer {token}"}

    async with httpx.AsyncClient() as client:
        response = await client.delete(
            f"{BACKEND_URL}/reservations/{reservation_id}",
            headers=headers,
        )
        response.raise_for_status()
        return response.json()