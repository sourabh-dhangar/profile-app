import React, { Component } from 'react';
import { StyleSheet, View, Image, Platform } from 'react-native';
import { normalizeMediaUrl, getCloudinaryThumbnail } from '../utils/media';

let ExpoVideo = null;
let ResizeMode = { COVER: 'cover', CONTAIN: 'contain' };

if (Platform.OS !== 'web') {
  try {
    const expoAv = require('expo-av');
    ExpoVideo = expoAv.Video;
    if (expoAv.ResizeMode) {
      ResizeMode = expoAv.ResizeMode;
    }
  } catch (e) {
    ExpoVideo = null;
  }
}

export const initAudioMode = async () => {
  if (Platform.OS === 'web') return;
  try {
    const expoAv = require('expo-av');
    if (expoAv?.Audio?.setAudioModeAsync) {
      await expoAv.Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    }
  } catch (e) {}
};

class VideoErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.log('[SafeVideoPlayer] Native video error caught:', error?.message);
    if (this.props.onError) {
      this.props.onError(error);
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

export default class SafeVideoPlayer extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      isLoaded: false,
    };
    this.videoRef = React.createRef();
  }

  componentDidMount() {
    if (this.props.isActive) {
      initAudioMode().catch(() => {});
    }
  }

  componentDidUpdate(prevProps) {
    if (this.videoRef.current) {
      if (prevProps.isPlaying !== this.props.isPlaying || prevProps.isActive !== this.props.isActive) {
        if (this.props.isActive && this.props.isPlaying) {
          this.videoRef.current.setIsMutedAsync?.(this.props.isMuted).catch(() => {});
          this.videoRef.current.playAsync?.().catch(() => {});
        } else {
          this.videoRef.current.setIsMutedAsync?.(true).catch(() => {});
          this.videoRef.current.pauseAsync?.().catch(() => {});
        }
      }
      if (prevProps.isMuted !== this.props.isMuted && this.props.isActive) {
        this.videoRef.current.setIsMutedAsync?.(this.props.isMuted).catch(() => {});
      }
    }
  }

  render() {
    const {
      videoUri,
      coverUri,
      isActive = true,
      isPlaying = true,
      isMuted = false,
      style,
      resizeMode = ResizeMode.COVER,
    } = this.props;

    const streamableVideoUri = normalizeMediaUrl(videoUri, 'video');
    const resolvedCoverUri = coverUri || (streamableVideoUri?.includes('cloudinary.com') ? getCloudinaryThumbnail(streamableVideoUri) : null) || null;
    const renderFallback = () =>
      resolvedCoverUri ? (
        <Image
          source={{ uri: resolvedCoverUri }}
          style={style || styles.defaultStyle}
          resizeMode="cover"
        />
      ) : (
        <View style={[style || styles.defaultStyle, { backgroundColor: '#020617' }]} />
      );

    if (!ExpoVideo || this.state.hasError || !streamableVideoUri) {
      return renderFallback();
    }

    return (
      <VideoErrorBoundary
        fallback={renderFallback()}
        onError={() => this.setState({ hasError: true })}
      >
        <ExpoVideo
          ref={this.videoRef}
          source={{ uri: streamableVideoUri }}
          {...(resolvedCoverUri ? { posterSource: { uri: resolvedCoverUri }, usePoster: true } : { usePoster: false })}
          posterStyle={style || styles.defaultStyle}
          resizeMode={resizeMode}
          shouldPlay={isActive && isPlaying}
          isLooping
          isMuted={!isActive || isMuted}
          style={style || StyleSheet.absoluteFillObject}
          onLoad={() => {
            this.setState({ isLoaded: true });
            if (this.props.isActive && this.props.isPlaying) {
              this.videoRef.current?.setIsMutedAsync?.(this.props.isMuted).catch(() => {});
              this.videoRef.current?.playAsync?.().catch(() => {});
            } else {
              this.videoRef.current?.setIsMutedAsync?.(true).catch(() => {});
              this.videoRef.current?.pauseAsync?.().catch(() => {});
            }
          }}
          onError={(err) => {
            console.log('[SafeVideoPlayer] Video playback error:', err);
            this.setState({ hasError: true });
          }}
        />
      </VideoErrorBoundary>
    );
  }
}

const styles = StyleSheet.create({
  defaultStyle: {
    width: '100%',
    height: '100%',
  },
});
