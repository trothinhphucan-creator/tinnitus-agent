import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

export interface ToneGeneratorRef {
  playTone: (frequency: number, volume: number, ear: 'left' | 'right' | 'both') => void;
  stopTone: () => void;
  setFrequency: (frequency: number) => void;
  setVolume: (volume: number) => void;
}

const HTML_SOURCE = "<!DOCTYPE html><html><head><meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0, maximum-scale=1.0\"><script>let audioCtx = null;let oscillator = null;let gainNode = null;let stereoPanner = null;function initAudio() {if (!audioCtx) {const AudioContext = window.AudioContext || window.webkitAudioContext;audioCtx = new AudioContext({ latencyHint: 'interactive' });}if (audioCtx.state === 'suspended') {audioCtx.resume();}}function stop() {if (oscillator) {try {oscillator.stop();oscillator.disconnect();} catch(e) {}oscillator = null;}}function play(frequency, volume, ear) {initAudio();stop();oscillator = audioCtx.createOscillator();gainNode = audioCtx.createGain();stereoPanner = audioCtx.createStereoPanner();oscillator.type = 'sine';oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);const panValue = ear === 'left' ? -1 : (ear === 'right' ? 1 : 0);stereoPanner.pan.setValueAtTime(panValue, audioCtx.currentTime);oscillator.connect(stereoPanner);stereoPanner.connect(gainNode);gainNode.connect(audioCtx.destination);oscillator.start();}function setFreq(frequency) {if (oscillator && audioCtx) {oscillator.frequency.setTargetAtTime(frequency, audioCtx.currentTime, 0.05);}}function setVol(volume) {if (gainNode && audioCtx) {gainNode.gain.setTargetAtTime(volume, audioCtx.currentTime, 0.05);}}document.addEventListener(\"message\", function(event) {try {const data = JSON.parse(event.data);if (data.type === 'play') play(data.frequency, data.volume, data.ear);if (data.type === 'stop') stop();if (data.type === 'frequency') setFreq(data.frequency);if (data.type === 'volume') setVol(data.volume);} catch (e) {window.ReactNativeWebView.postMessage(JSON.stringify({ error: e.message }));}});window.addEventListener(\"message\", function(event) {try {const data = JSON.parse(event.data);if (data.type === 'play') play(data.frequency, data.volume, data.ear);if (data.type === 'stop') stop();if (data.type === 'frequency') setFreq(data.frequency);if (data.type === 'volume') setVol(data.volume);} catch (e) {window.ReactNativeWebView.postMessage(JSON.stringify({ error: e.message }));}});window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ready' }));</script></head><body style=\"background:transparent;\"></body></html>";

export const ToneGenerator = forwardRef<ToneGeneratorRef, {}>((props, ref) => {
  const webviewRef = useRef<WebView>(null);

  useImperativeHandle(ref, () => ({
    playTone: (frequency, volume, ear) => {
      webviewRef.current?.injectJavaScript(
        "window.postMessage('{\"type\":\"play\",\"frequency\":" + frequency + ",\"volume\":" + volume + ",\"ear\":\"" + ear + "\"}', '*'); true;"
      );
    },
    stopTone: () => {
      webviewRef.current?.injectJavaScript(
        "window.postMessage('{\"type\":\"stop\"}', '*'); true;"
      );
    },
    setFrequency: (frequency) => {
      webviewRef.current?.injectJavaScript(
        "window.postMessage('{\"type\":\"frequency\",\"frequency\":" + frequency + "}', '*'); true;"
      );
    },
    setVolume: (volume) => {
      webviewRef.current?.injectJavaScript(
        "window.postMessage('{\"type\":\"volume\",\"volume\":" + volume + "}', '*'); true;"
      );
    }
  }));

  return (
    <View style={styles.hidden}>
      <WebView
        ref={webviewRef}
        originWhitelist={['*']}
        source={{ html: HTML_SOURCE }}
        javaScriptEnabled={true}
        allowFileAccessFromFileURLs={true}
        mediaPlaybackRequiresUserAction={false}
        containerStyle={styles.hidden}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  hidden: {
    height: 0,
    width: 0,
    opacity: 0,
    position: 'absolute',
  },
});
