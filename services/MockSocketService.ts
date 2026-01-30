
import { DrawingEvent, User, Point, Stroke, ToolType } from '../types';

const CHANNEL_NAME = 'collab_canvas_v1';
const STORAGE_KEY = 'collab_canvas_history';

export class MockSocketService {
  private users: Record<string, User> = {};
  private globalHistory: Stroke[] = [];
  private redoHistory: Stroke[] = [];
  private channel: BroadcastChannel;
  
  private onUserUpdateCallback?: (users: Record<string, User>) => void;
  private onDrawEventCallback?: (event: DrawingEvent) => void;
  private onHistoryUpdateCallback?: (history: Stroke[]) => void;

  constructor(private currentUser: User) {
    this.channel = new BroadcastChannel(CHANNEL_NAME);
    this.users[currentUser.id] = currentUser;
    
    // Load persisted history
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        this.globalHistory = JSON.parse(saved);
      } catch (e) {
        this.globalHistory = [];
      }
    }

    // Listen for messages from other tabs
    this.channel.onmessage = (event) => {
      const { type, payload } = event.data;
      
      switch (type) {
        case 'DRAW':
          this.onDrawEventCallback?.(payload);
          break;
        case 'CURSOR':
          this.users[payload.userId] = { 
            ...payload,
            id: payload.userId // ensure ID is correct
          };
          this.onUserUpdateCallback?.({ ...this.users });
          break;
        case 'UNDO':
          this.executeUndo(false);
          break;
        case 'REDO':
          this.executeRedo(false);
          break;
        case 'CLEAR':
          this.executeClear(false);
          break;
        case 'SYNC_REQUEST':
          this.broadcast('SYNC_RESPONSE', { history: this.globalHistory });
          break;
        case 'SYNC_RESPONSE':
          if (this.globalHistory.length === 0 && payload.history.length > 0) {
            this.globalHistory = payload.history;
            this.onHistoryUpdateCallback?.([...this.globalHistory]);
          }
          break;
      }
    };

    // Request initial state from other tabs
    this.broadcast('SYNC_REQUEST', {});
    
    // Heartbeat
    setInterval(() => {
      this.sendCursorUpdate(this.currentUser.cursor);
    }, 1000);

    // Simulate a "Collaborator" for the demo environment
    this.initDemoBot();
  }

  private initDemoBot() {
    const botId = 'bot-101';
    this.users[botId] = {
      id: botId,
      name: 'Artistic AI',
      color: '#8b5cf6',
      cursor: { x: 400, y: 400 },
      isDrawing: false
    };

    // Occasionally draw something to show collaboration
    setInterval(() => {
      if (Math.random() > 0.8) {
        this.simulateBotDrawing(botId);
      }
    }, 5000);
  }

  private async simulateBotDrawing(botId: string) {
    const strokeId = 'bot-stroke-' + Math.random().toString(36).slice(2);
    const startPoint = { x: Math.random() * 1000 + 200, y: Math.random() * 1000 + 200 };
    
    this.sendDrawEvent({
      type: 'start',
      userId: botId,
      strokeId,
      point: startPoint,
      style: { color: '#8b5cf6', width: 5, tool: ToolType.BRUSH }
    });

    for (let i = 1; i < 10; i++) {
      await new Promise(r => setTimeout(r, 50));
      this.sendDrawEvent({
        type: 'move',
        userId: botId,
        strokeId,
        point: { x: startPoint.x + i * 15, y: startPoint.y + Math.sin(i) * 30 }
      });
    }

    this.sendDrawEvent({ type: 'end', userId: botId, strokeId });
  }

  private broadcast(type: string, payload: any) {
    try {
      this.channel.postMessage({ type, payload });
    } catch (e) {
      console.warn("BroadcastChannel error:", e);
    }
  }

  sendDrawEvent(event: DrawingEvent) {
    if (this.users[event.userId]) {
      this.users[event.userId].isDrawing = event.type !== 'end';
      this.onUserUpdateCallback?.({ ...this.users });
    }
    
    this.onDrawEventCallback?.(event);
    this.broadcast('DRAW', event);
  }

  commitStroke(stroke: Stroke) {
    // Only add if it's not already the last one (prevents double entry)
    if (this.globalHistory.length === 0 || this.globalHistory[this.globalHistory.length - 1].id !== stroke.id) {
      this.globalHistory.push(stroke);
      this.persist();
    }
  }

  sendCursorUpdate(point: Point) {
    this.currentUser.cursor = point;
    const payload = { 
      userId: this.currentUser.id, 
      cursor: point, 
      name: this.currentUser.name, 
      color: this.currentUser.color,
      isDrawing: this.currentUser.isDrawing 
    };
    this.broadcast('CURSOR', payload);
    this.onUserUpdateCallback?.({ ...this.users });
  }

  private persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.globalHistory));
  }

  undo() {
    this.executeUndo(true);
  }

  private executeUndo(isInitiator: boolean) {
    const lastStroke = this.globalHistory.pop();
    if (lastStroke) {
      this.redoHistory.push(lastStroke);
      this.onHistoryUpdateCallback?.([...this.globalHistory]);
      this.persist();
      if (isInitiator) this.broadcast('UNDO', {});
    }
  }

  redo() {
    this.executeRedo(true);
  }

  private executeRedo(isInitiator: boolean) {
    const nextStroke = this.redoHistory.pop();
    if (nextStroke) {
      this.globalHistory.push(nextStroke);
      this.onHistoryUpdateCallback?.([...this.globalHistory]);
      this.persist();
      if (isInitiator) this.broadcast('REDO', {});
    }
  }

  clear() {
    this.executeClear(true);
  }

  private executeClear(isInitiator: boolean) {
    this.globalHistory = [];
    this.redoHistory = [];
    this.onHistoryUpdateCallback?.([]);
    this.persist();
    if (isInitiator) this.broadcast('CLEAR', {});
  }

  onUserUpdate(cb: (users: Record<string, User>) => void) {
    this.onUserUpdateCallback = cb;
    cb(this.users);
  }

  onDrawEvent(cb: (event: DrawingEvent) => void) {
    this.onDrawEventCallback = cb;
  }

  onHistoryUpdate(cb: (history: Stroke[]) => void) {
    this.onHistoryUpdateCallback = cb;
    cb(this.globalHistory);
  }

  disconnect() {
    this.channel.close();
  }
}
