import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, StopCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const VoiceAssistant = ({ language, onTranscript }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [waveformActive, setWaveformActive] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await transcribeAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setWaveformActive(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setWaveformActive(false);
      setIsProcessing(true);
    }
  };

  const transcribeAudio = async (audioBlob) => {
    try {
      const formData = new FormData();
      formData.append('file', audioBlob, 'recording.webm');
      formData.append('language', language);

      const response = await axios.post(`${API}/transcribe-audio`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.text) {
        onTranscript(response.data.text);
      }
    } catch (error) {
      console.error('Transcription failed:', error);
      alert('Failed to transcribe audio. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="glass-panel p-6" data-testid="voice-assistant">
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-4">Voice Assistant</h3>
        
        {/* Waveform Visualization */}
        <div className="waveform-container mb-6">
          {waveformActive ? (
            <>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="waveform-bar" />
              ))}
            </>
          ) : (
            <div className="text-slate-500 text-sm">Press button to speak</div>
          )}
        </div>

        {/* Control Button */}
        <AnimatePresence mode="wait">
          {!isRecording && !isProcessing && (
            <motion.div
              key="start"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
            >
              <Button
                onClick={startRecording}
                className="btn-medical w-32 h-32 rounded-full"
                data-testid="start-recording-btn"
              >
                <Mic className="w-12 h-12" />
              </Button>
            </motion.div>
          )}

          {isRecording && (
            <motion.div
              key="stop"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
            >
              <Button
                onClick={stopRecording}
                className="w-32 h-32 rounded-full bg-red-500 hover:bg-red-600"
                data-testid="stop-recording-btn"
              >
                <StopCircle className="w-12 h-12" />
              </Button>
            </motion.div>
          )}

          {isProcessing && (
            <motion.div
              key="processing"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="w-32 h-32 rounded-full glass-panel flex items-center justify-center"
            >
              <Loader2 className="w-12 h-12 animate-spin text-cyan-400" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Status Text */}
        <div className="mt-4 text-sm text-slate-400">
          {isRecording && 'Recording... Speak now'}
          {isProcessing && 'Processing audio...'}
          {!isRecording && !isProcessing && 'Ready to listen'}
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;