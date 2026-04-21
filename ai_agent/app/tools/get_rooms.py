import httpx

BACKEND_URL = "http://127.0.0.1:8000"


async def get_rooms_tool(token: str) -> dict:
    headers = {"Authorization": f"Bearer {token}"}

    async with httpx.AsyncClient() as client:
        response = await client.get(f"{BACKEND_URL}/rooms/", headers=headers)
        response.raise_for_status()
        return response.json()