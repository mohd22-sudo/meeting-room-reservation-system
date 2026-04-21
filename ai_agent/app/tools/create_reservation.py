import httpx

BACKEND_URL = "http://127.0.0.1:8000"


async def create_reservation_tool(token: str, payload: dict) -> dict:
    headers = {"Authorization": f"Bearer {token}"}

    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{BACKEND_URL}/reservations/",
            json=payload,
            headers=headers,
        )
        response.raise_for_status()
        return response.json()