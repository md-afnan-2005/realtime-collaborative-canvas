
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Canvas, CanvasHandle } from './components/Canvas';
import { Toolbar } from './components/Toolbar';
import { UserList } from './components/UserList';
import { Cursors } from './components/Cursors';
import { Stroke, User, ToolType, StrokeStyle, Point } from './types';
import { COLORS, STROKE_WIDTHS, USER_COLORS, NAMES } from './constants';
import { MockSocketService } from './services/MockSocketService';

const App: React.FC = () => {
  const [history, setHistory] = useState<Stroke[]>([]);
  const [redoStack, setRedoStack] = useState<Stroke[]>([]);
  const [activeStrokes, setActiveStrokes] = useState<Record<string, Stroke>>({});
  const [users, setUsers] = useState<Record<string, User>>({});
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentStyle, setCurrentStyle] = useState<StrokeStyle>({
    color: COLORS[0],
    width: STROKE_WIDTHS[1],
    tool: ToolType.BRUSH,
  });

  const socketRef = useRef<MockSocketService | null>(null);
  const canvasRef = useRef<CanvasHandle>(null);

  useEffect(() => {
    const userId = 'user-' + Math.random().toString(36).substring(7);
    const userColor = USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)];
    const userName = NAMES[Math.floor(Math.random() * NAMES.length)];
    
    const newUser: User = {
      id: userId,
      name: userName,
      color: userColor,
      cursor: { x: 0, y: 0 },
      isDrawing: false,
    };

    setCurrentUser(newUser);
    const socket = new MockSocketService(newUser);
    socketRef.current = socket;
    
    socket.onUserUpdate((allUsers) => {
      setUsers({ ...allUsers });
    });

    socket.onDrawEvent((event) => {
      if (event.type === 'start') {
        setActiveStrokes(prev => ({
          ...prev,
          [event.strokeId]: {
            id: event.strokeId,
            userId: event.userId,
            points: [event.point!],
            style: event.style!
          }
        }));
      } else if (event.type === 'move') {
        setActiveStrokes(prev => {
          const stroke = prev[event.strokeId];
          if (!stroke) return prev;
          return {
            ...prev,
            [event.strokeId]: {
              ...stroke,
              points: [...stroke.points, event.point!]
            }
          };
        });
      } else if (event.type === 'end') {
        setActiveStrokes(prev => {
          const finishedStroke = prev[event.strokeId];
          if (finishedStroke) {
            setHistory(h => {
              // Avoid duplicate adds
              if (h.some(s => s.id === finishedStroke.id)) return h;
              return [...h, finishedStroke];
            });
            setRedoStack([]);
            if (event.userId === userId) {
              socket.commitStroke(finishedStroke);
            }
          }
          const { [event.strokeId]: _, ...rest } = prev;
          return rest;
        });
      }
    });

    socket.onHistoryUpdate((newHistory) => {
      setHistory([...newHistory]);
      setRedoStack([]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleUndo = useCallback(() => socketRef.current?.undo(), []);
  const handleRedo = useCallback(() => socketRef.current?.redo(), []);
  const handleClear = useCallback(() => {
    if (confirm("Clear the entire canvas for everyone?")) {
      socketRef.current?.clear();
    }
  }, []);

  const handleDrawStart = (point: Point) => {
    const strokeId = 'stroke-' + Math.random().toString(36).substring(7);
    socketRef.current?.sendDrawEvent({
      type: 'start',
      userId: currentUser!.id,
      strokeId,
      point,
      style: currentStyle
    });
  };

  const handleDrawMove = (point: Point, strokeId: string) => {
    socketRef.current?.sendDrawEvent({
      type: 'move',
      userId: currentUser!.id,
      strokeId,
      point
    });
  };

  const handleDrawEnd = (strokeId: string) => {
    socketRef.current?.sendDrawEvent({
      type: 'end',
      userId: currentUser!.id,
      strokeId
    });
  };

  const handleCursorMove = (point: Point) => {
    socketRef.current?.sendCursorUpdate(point);
  };

  const handleDownload = () => {
    canvasRef.current?.download();
  };

  if (!currentUser) return null;

  return (
    <div className="relative w-screen h-screen bg-slate-50 flex flex-col select-none overflow-hidden font-sans">
      <div className="absolute top-6 left-6 z-20 pointer-events-none flex items-center gap-4">
        <div className="p-3 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-200">
          <i className="fas fa-signature text-white text-2xl"></i>
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none">CollabCanvas</h1>
          <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mt-1.5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
            Real-time Sync Active
          </p>
        </div>
      </div>

      <Toolbar 
        style={currentStyle} 
        setStyle={setCurrentStyle} 
        onUndo={handleUndo} 
        onRedo={handleRedo}
        onClear={handleClear}
        canUndo={history.length > 0}
        canRedo={redoStack.length > 0}
      />
      
      <UserList users={Object.values(users)} currentUser={currentUser} />

      <main className="flex-1 relative overflow-hidden">
        <Canvas 
          ref={canvasRef}
          history={history}
          activeStrokes={activeStrokes}
          onDrawStart={handleDrawStart}
          onDrawMove={handleDrawMove}
          onDrawEnd={handleDrawEnd}
          onCursorMove={handleCursorMove}
          currentStyle={currentStyle}
          currentUser={currentUser}
        />
        <Cursors users={Object.values(users)} currentUser={currentUser} />
      </main>

      <div className="absolute bottom-6 right-6 flex gap-3 z-30">
        <button 
          onClick={handleDownload}
          className="px-5 py-2.5 bg-white text-slate-700 font-bold rounded-xl shadow-lg border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 flex items-center gap-2 transition-all active:scale-95 group"
        >
          <i className="fas fa-cloud-download-alt text-indigo-500 group-hover:bounce"></i>
          Export PNG
        </button>
      </div>

      <div className="absolute bottom-6 left-6 bg-slate-900/90 backdrop-blur-md px-5 py-3 rounded-2xl shadow-2xl text-[11px] font-bold text-white z-10 flex items-center gap-4 border border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]"></div>
          CONNECTED
        </div>
        <div className="w-px h-4 bg-white/20"></div>
        <div className="text-white/70 uppercase tracking-tight">
          Global Stacks: <span className="text-white">{history.length}</span>
        </div>
      </div>
    </div>
  );
};

export default App;
