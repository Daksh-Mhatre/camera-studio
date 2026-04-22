import { useState, useCallback, useRef } from 'react';

/**
 * Enables drag-and-drop of image/video files onto a target element.
 * Returns { isDragging, dragProps } — spread dragProps onto the target div.
 * Calls onFilesDropped(files) with an array of File objects.
 */
export function useDragImport({ onFilesDropped, accept = ['image/', 'video/'] }) {
  const [isDragging, setIsDragging] = useState(false);
  const dragCountRef = useRef(0); // track nested enter/leave

  const onDragEnter = useCallback((e) => {
    e.preventDefault();
    dragCountRef.current++;
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e) => {
    e.preventDefault();
    dragCountRef.current--;
    if (dragCountRef.current <= 0) {
      dragCountRef.current = 0;
      setIsDragging(false);
    }
  }, []);

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    dragCountRef.current = 0;
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files).filter(f =>
      accept.some(type => f.type.startsWith(type))
    );
    if (files.length) onFilesDropped(files);
  }, [accept, onFilesDropped]);

  return {
    isDragging,
    dragProps: { onDragEnter, onDragLeave, onDragOver, onDrop },
  };
}
