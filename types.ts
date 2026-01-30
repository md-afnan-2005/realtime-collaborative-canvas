
export interface Point {
  x: number;
  y: number;
}

export enum ToolType {
  BRUSH = 'brush',
  ERASER = 'eraser'
}

export interface StrokeStyle {
  color: string;
  width: number;
  tool: ToolType;
}

export interface Stroke {
  id: string;
  userId: string;
  points: Point[];
  style: StrokeStyle;
}

export interface User {
  id: string;
  name: string;
  color: string;
  cursor: Point;
  isDrawing: boolean;
}

export interface DrawingEvent {
  type: 'start' | 'move' | 'end';
  userId: string;
  strokeId: string;
  point?: Point;
  style?: StrokeStyle;
}

export interface AppState {
  history: Stroke[];
  redoStack: Stroke[];
  users: Record<string, User>;
  currentUser: User | null;
}
