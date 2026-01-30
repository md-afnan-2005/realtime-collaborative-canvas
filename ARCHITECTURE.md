
# Architecture Documentation - CollabCanvas

## 1. Data Flow Diagram
User Input (Mouse/Touch) -> Normalize Coords (Internal 2000x2000 Space) -> Local State Update -> Socket Service Emitting (Broadcast) -> Other Client Receives -> Remote Stroke Layer Updated -> Redraw Canvas.

## 2. WebSocket Protocol (Simulation)
Events transmitted:
- `USER_UPDATE`: Syncs list of active users, their colors, and names.
- `CURSOR_MOVE`: Sends {userId, x, y} to render ghost cursors.
- `DRAW_EVENT`: 
    - `start`: {userId, strokeId, point, style}
    - `move`: {userId, strokeId, point}
    - `end`: {userId, strokeId}
- `GLOBAL_UNDO`: Commands all clients to remove the top item from history and redraw.

## 3. Undo / Redo Strategy
We use a **Global History Stack**. Instead of local undo (only your strokes), this application implements global undo where the last stroke added to the shared canvas is popped. 
- The "Server" (Mocked in `MockSocketService`) maintains the `globalHistory`.
- When a user clicks Undo, the server broadcasts an updated history stack.
- Clients perform a full clear and repaint using optimized path rendering to ensure everyone sees the exact same state.

## 4. Performance Decisions
- **Internal Resolution:** Canvas is fixed at 2000x2000. This ensures that coordinates translated from a 1080p screen and a 720p screen map to the same mathematical points on the shared grid.
- **RequestAnimationFrame:** The Canvas logic uses React state updates that trigger a `render()` loop, but path data is simplified using **Quadratic Curves** to reduce the number of points needed for smooth visuals.
- **Batched Drawing:** While drawing is "live", only the specific `activeStrokes` are layered on top of the "baked" history to avoid full canvas repaints every single frame during interaction.

## 5. Conflict Handling
Simultaneous drawing is handled by storing `activeStrokes` keyed by `strokeId`. Since each stroke is unique, multiple users can modify their respective `activeStrokes` entry in the `Record` state simultaneously without overwriting each other's data.
