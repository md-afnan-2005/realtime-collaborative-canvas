
import React from 'react';
import { ToolType, StrokeStyle } from '../types';
import { COLORS, STROKE_WIDTHS } from '../constants';

interface ToolbarProps {
  style: StrokeStyle;
  setStyle: React.Dispatch<React.SetStateAction<StrokeStyle>>;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({ 
  style, 
  setStyle, 
  onUndo, 
  onRedo, 
  onClear,
  canUndo, 
  canRedo 
}) => {
  return (
    <div className="absolute top-1/2 left-6 -translate-y-1/2 flex flex-col gap-4 p-4 bg-white/95 backdrop-blur-xl rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-white/50 z-30">
      {/* Tools */}
      <div className="flex flex-col gap-2">
        <button
          onClick={() => setStyle(s => ({ ...s, tool: ToolType.BRUSH }))}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
            style.tool === ToolType.BRUSH ? 'bg-indigo-600 text-white shadow-lg scale-105' : 'bg-gray-100 text-gray-400 hover:text-gray-600 hover:bg-gray-200'
          }`}
          title="Brush (B)"
        >
          <i className="fas fa-paint-brush text-lg"></i>
        </button>
        <button
          onClick={() => setStyle(s => ({ ...s, tool: ToolType.ERASER }))}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
            style.tool === ToolType.ERASER ? 'bg-indigo-600 text-white shadow-lg scale-105' : 'bg-gray-100 text-gray-400 hover:text-gray-600 hover:bg-gray-200'
          }`}
          title="Eraser (E)"
        >
          <i className="fas fa-eraser text-lg"></i>
        </button>
      </div>

      <div className="h-px bg-gray-200/50 mx-1"></div>

      {/* History */}
      <div className="flex flex-col gap-2">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="w-12 h-12 rounded-2xl flex items-center justify-center bg-gray-100 text-gray-400 hover:text-gray-600 hover:bg-gray-200 disabled:opacity-20 disabled:hover:bg-gray-100 transition-all"
          title="Undo (Ctrl+Z)"
        >
          <i className="fas fa-undo"></i>
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="w-12 h-12 rounded-2xl flex items-center justify-center bg-gray-100 text-gray-400 hover:text-gray-600 hover:bg-gray-200 disabled:opacity-20 disabled:hover:bg-gray-100 transition-all"
          title="Redo (Ctrl+Y)"
        >
          <i className="fas fa-redo"></i>
        </button>
        <button
          onClick={onClear}
          className="w-12 h-12 rounded-2xl flex items-center justify-center bg-red-50 text-red-400 hover:text-red-600 hover:bg-red-100 transition-all"
          title="Clear Canvas"
        >
          <i className="fas fa-trash-alt"></i>
        </button>
      </div>

      <div className="h-px bg-gray-200/50 mx-1"></div>

      {/* Color Grid */}
      <div className="grid grid-cols-2 gap-2">
        {COLORS.map((c) => (
          <button
            key={c}
            onClick={() => setStyle(s => ({ ...s, color: c, tool: ToolType.BRUSH }))}
            className={`w-5 h-5 rounded-full border border-gray-100 transition-all ${
              style.color === c && style.tool !== ToolType.ERASER ? 'scale-125 ring-2 ring-indigo-500 ring-offset-2' : 'hover:scale-110'
            }`}
            style={{ backgroundColor: c }}
          />
        ))}
      </div>

      <div className="h-px bg-gray-200/50 mx-1"></div>

      {/* Stroke Width Selector */}
      <div className="flex flex-col gap-3 items-center py-2">
        {STROKE_WIDTHS.map((w) => (
          <button
            key={w}
            onClick={() => setStyle(s => ({ ...s, width: w }))}
            className={`rounded-full transition-all ${
              style.width === w ? 'bg-indigo-600 scale-125 ring-2 ring-indigo-200 ring-offset-1' : 'bg-gray-300 hover:bg-gray-400'
            }`}
            style={{ 
              width: `${Math.max(4, w / 2)}px`, 
              height: `${Math.max(4, w / 2)}px` 
            }}
          />
        ))}
      </div>
    </div>
  );
};
