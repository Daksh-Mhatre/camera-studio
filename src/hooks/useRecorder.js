import { useState, useRef, useCallback, useEffect } from 'react';
import { getBestVideoMimeType, isRecordingSupported } from '../services/cameraService';
import { saveCapture, generateFilename } from '../services/storageService';

export function useRecorder({ stream, micId, audioEnabled, videoBitrate, onCapture }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(null);

  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const startTimeRef = useRef(null);
  const pausedMsRef = useRef(0);
  const pauseStartRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      try { recorderRef.current?.stop(); } catch {}
    };
  }, []);

  const buildRecordStream = useCallback(async () => {
    if (!stream) return null;
    const videoTracks = stream.getVideoTracks();
    if (!videoTracks.length) return null;
    const recordStream = new MediaStream([...videoTracks]);
    if (audioEnabled) {
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({
          audio: micId ? { deviceId: { exact: micId } } : true,
        });
        audioStream.getAudioTracks().forEach(t => recordStream.addTrack(t));
      } catch {}
    }
    return recordStream;
  }, [stream, micId, audioEnabled]);

  const startRecording = useCallback(async () => {
    if (!isRecordingSupported()) { setError('Video recording not supported in this browser.'); return; }
    if (isRecording) return;
    setError(null);
    chunksRef.current = [];
    pausedMsRef.current = 0;

    const recordStream = await buildRecordStream();
    if (!recordStream) { setError('No camera stream available.'); return; }

    const mimeType = getBestVideoMimeType();
    const options = { videoBitsPerSecond: videoBitrate };
    if (mimeType) options.mimeType = mimeType;

    try {
      const recorder = new MediaRecorder(recordStream, options);
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data?.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        clearInterval(timerRef.current);
        recordStream.getAudioTracks().forEach(t => t.stop());
        const finalMime = recorder.mimeType || mimeType || 'video/webm';
        const blob = new Blob(chunksRef.current, { type: finalMime });
        const ext = finalMime.includes('mp4') ? 'mp4' : 'webm';
        const filename = generateFilename('video', ext);
        const capture = await saveCapture({ blob, type: 'video', mimeType: finalMime, thumbnail: null, width: null, height: null });
        setIsRecording(false);
        setIsPaused(false);
        setDuration(0);
        onCapture?.({ ...capture, filename });
      };

      recorder.onerror = () => {
        setError('Recording error occurred.');
        setIsRecording(false);
        clearInterval(timerRef.current);
      };

      recorder.start(1000);
      startTimeRef.current = Date.now();
      setIsRecording(true);
      setIsPaused(false);
      setDuration(0);

      timerRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTimeRef.current - pausedMsRef.current) / 1000;
        setDuration(Math.floor(elapsed));
      }, 500);
    } catch (err) {
      setError(`Could not start recording: ${err.message}`);
      recordStream.getAudioTracks().forEach(t => t.stop());
    }
  }, [isRecording, buildRecordStream, videoBitrate, onCapture]);

  const stopRecording = useCallback(() => {
    if (!recorderRef.current || recorderRef.current.state === 'inactive') return;
    recorderRef.current.stop();
  }, []);

  const pauseRecording = useCallback(() => {
    if (recorderRef.current?.state !== 'recording') return;
    recorderRef.current.pause();
    pauseStartRef.current = Date.now();
    clearInterval(timerRef.current);
    setIsPaused(true);
  }, []);

  const resumeRecording = useCallback(() => {
    if (recorderRef.current?.state !== 'paused') return;
    recorderRef.current.resume();
    if (pauseStartRef.current) {
      pausedMsRef.current += Date.now() - pauseStartRef.current;
      pauseStartRef.current = null;
    }
    timerRef.current = setInterval(() => {
      const elapsed = (Date.now() - startTimeRef.current - pausedMsRef.current) / 1000;
      setDuration(Math.floor(elapsed));
    }, 500);
    setIsPaused(false);
  }, []);

  const canPause = typeof MediaRecorder !== 'undefined' && 'pause' in (MediaRecorder.prototype || {});

  return { isRecording, isPaused, duration, error, canPause, startRecording, stopRecording, pauseRecording, resumeRecording };
}
