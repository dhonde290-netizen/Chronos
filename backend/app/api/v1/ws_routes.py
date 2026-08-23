"""
WebSocket Live Telemetry & Event Streaming Endpoint.
Broadcasts real-time events from the AsyncEventBus to connected investigator dashboards.
"""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from backend.app.api.deps import get_orchestrator
from backend.app.orchestration import EventMessage

router = APIRouter()


class WebSocketConnectionManager:
    def __init__(self) -> None:
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket) -> None:
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket) -> None:
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast_json(self, data: dict) -> None:
        for connection in list(self.active_connections):
            try:
                await connection.send_json(data)
            except Exception:
                self.disconnect(connection)


ws_manager = WebSocketConnectionManager()


@router.websocket("/live-events")
async def websocket_live_events(websocket: WebSocket) -> None:
    """
    Subscribes client to live forensic investigation events.
    """
    await ws_manager.connect(websocket)
    orchestrator = get_orchestrator()

    # Register bridge handler
    async def bridge_handler(event: EventMessage) -> None:
        await ws_manager.broadcast_json(event.to_dict())

    orchestrator.event_bus.subscribe_all(bridge_handler)

    try:
        while True:
            # Keep connection alive
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
    finally:
        ws_manager.disconnect(websocket)
