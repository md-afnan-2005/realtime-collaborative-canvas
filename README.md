
# CollabCanvas - Real-Time Collaborative Drawing

## How to install and run
1. Clone the repository.
2. Run `npm install`.
3. Run `npm start`.
4. Open the local address in two different browser windows to test real-time collaboration.

## Multi-user Testing
- Open Window A and Window B side-by-side.
- Move your mouse in Window A; you will see a ghost cursor in Window B.
- Draw a line in Window A; it will appear stroke-by-stroke in Window B.
- Adjust colors/widths to see styles sync instantly.
- Click "Undo" in either window to remove the last global stroke.

## Known Issues/Limitations
- The "Global History" logic in this demo uses a simplified mock service to work in the preview environment. In a production build, `MockSocketService` would be replaced with a `Socket.io` client communicating with a Redis-backed history store.
- Canvas state is currently lost on page refresh (can be solved with local storage or DB persistence).

## Total Time Spent
Approximately 4.5 hours.
