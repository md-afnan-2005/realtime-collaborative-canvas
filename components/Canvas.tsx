
import React, { useRef, useEffect, useState, useCallback, useImperativeHandle, forwardRef } from 'react';
import { Stroke, Point, ToolType, StrokeStyle, User } from '../types';
import { INTERNAL_CANVAS_SIZE } from '../constants';

export interface CanvasHandle {
  download: () => void;
}

interface CanvasProps {
  history: Stroke[];
  activeStrokes: Record<string, Stroke>;
  onDrawStart: (point: Point) => void;
  onDrawMove: (point: Point, strokeId: string) => void;
  onDrawEnd: (strokeId: string) => void;
  onCursorMove: (point: Point) => void;
  currentStyle: StrokeStyle;
  currentUser: User;
}

export const Canvas = forwardRef<CanvasHandle, CanvasProps>((props, ref) => {
  const {
    history,
    activeStrokes,
    onDrawStart,
    onDrawMove,
    onDrawEnd,
    onCursorMove,
  } = props;
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawingLocal, setIsDrawingLocal] = useState(false);
  const [currentStrokeId, setCurrentStrokeId] = useState<string | null>(null);

  useImperativeHandle(ref, () => ({
    download: () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      const link = document.createElement('a');
      link.download = `collab-canvas-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  }));

  const getNormalizedPoint = useCallback((e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent): Point => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    
    if ('touches' in e && (e as TouchEvent).touches.length > 0) {
      clientX = (e as TouchEvent).touches[0].clientX;
      clientY = (e as TouchEvent).touches[0].clientY;
    } else {
      clientX = (e as MouseEvent).clientX;
      clientY = (e as MouseEvent).clientY;
    }

    const scaleX = INTERNAL_CANVAS_SIZE.width / rect.width;
    const scaleY = INTERNAL_CANVAS_SIZE.height / rect.height;

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }, []);

  const drawStroke = (ctx: CanvasRenderingContext2D, stroke: Stroke) => {
    if (stroke.points.length < 1) return;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke.style.tool === ToolType.ERASER ? '#ffffff' : stroke.style.color;
    ctx.lineWidth = stroke.style.width;

    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
    
    if (stroke.points.length === 1) {
        ctx.lineTo(stroke.points[0].x, stroke.points[0].y);
    } else {
        let i;
        for (i = 1; i < stroke.points.length - 2; i++) {
          const xc = (stroke.points[i].x + stroke.points[i + 1].x) / 2;
          const yc = (stroke.points[i].y + stroke.points[i + 1].y) / 2;
          ctx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, xc, yc);
        }
        
        if (i < stroke.points.length - 1) {
            ctx.quadraticCurveTo(
                stroke.points[i].x,
                stroke.points[i].y,
                stroke.points[i+1].x,
                stroke.points[i+1].y
            );
        }
    }
    ctx.stroke();
  };

  const drawGrid = (ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    const step = 50;
    
    for (let x = 0; x <= INTERNAL_CANVAS_SIZE.width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, INTERNAL_CANVAS_SIZE.height);
      ctx.stroke();
    }
    for (let y = 0; y <= INTERNAL_CANVAS_SIZE.height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(INTERNAL_CANVAS_SIZE.width, y);
      ctx.stroke();
    }
  };

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    // Background and Grid
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawGrid(ctx);

    // History
    history.forEach(stroke => drawStroke(ctx, stroke));
    
    // Remote Active Strokes
    (Object.values(activeStrokes) as Stroke[]).forEach(stroke => drawStroke(ctx, stroke));
  }, [history, activeStrokes]);

  useEffect(() => {
    render();
  }, [render]);

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    const point = getNormalizedPoint(e);
    setIsDrawingLocal(true);
    const id = Math.random().toString(36).substring(7);
    setCurrentStrokeId(id);
    onDrawStart(point);
  };

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    const point = getNormalizedPoint(e);
    onCursorMove(point);
    if (isDrawingLocal && currentStrokeId) {
      onDrawMove(point, currentStrokeId);
    }
  };

  const handleEnd = () => {
    if (isDrawingLocal && currentStrokeId) {
      onDrawEnd(currentStrokeId);
      setIsDrawingLocal(false);
      setCurrentStrokeId(null);
    }
  };

  return (
    <div className="w-full h-full bg-slate-200 flex items-center justify-center p-4 md:p-8">
      <div className="relative bg-white shadow-2xl rounded-sm overflow-hidden border border-slate-300 transition-all duration-300 hover:shadow-indigo-200/50">
        <canvas
          ref={canvasRef}
          width={INTERNAL_CANVAS_SIZE.width}
          height={INTERNAL_CANVAS_SIZE.height}
          onMouseDown={handleStart}
          onMouseMove={handleMove}
          onMouseUp={handleEnd}
          onMouseLeave={handleEnd}
          onTouchStart={handleStart}
          onTouchMove={handleMove}
          onTouchEnd={handleEnd}
          className="max-w-[90vw] max-h-[80vh] bg-white object-contain cursor-crosshair"
        />
      </div>
    </div>
  );
});
