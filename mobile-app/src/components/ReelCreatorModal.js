import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { normalizeMediaUrl, isGoogleDriveUrl } from '../utils/media';
import { uploadToCloudinary } from '../services/cloudinary';
import { useAppTheme } from '../theme';

const QUICK_HASHTAGS = [
  '#trending',
  '#portfolio',
  '#business',
  '#design',
  '#tech',
  '#demo',
  '#creator',
];

export default function ReelCreatorModal({
  visible,
  onClose,
  onSubmitReel,
  onUpdateReel,
  initialReel = null,
  onShowToast,
}) {
  const { isLight, colors } = useAppTheme();
  const isEditMode = Boolean(initialReel && initialReel._id);

  const [mediaType, setMediaType] = useState('video'); // 'video' | 'image'
  const [videoUrl, setVideoUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [duration, setDuration] = useState(15);
  const [visibility, setVisibility] = useState('public'); // 'public' | 'profile-only' | 'private'
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingToCloud, setIsUploadingToCloud] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [coverUploadProgress, setCoverUploadProgress] = useState(0);
  const [showUrlInput, setShowUrlInput] = useState(false);

  const resetAllFields = () => {
    setMediaType('video');
    setVideoUrl('');
    setImageUrl('');
    setThumbnailUrl('');
    setCaption('');
    setDuration(15);
    setVisibility('public');
    setIsUploading(false);
    setIsUploadingToCloud(false);
    setUploadProgress(0);
    setUploadedFileName('');
    setIsUploadingCover(false);
    setCoverUploadProgress(0);
    setShowUrlInput(false);
  };

  // Sync state when modal opens: clean slate for New Reel, or prefill for Edit Reel
  useEffect(() => {
    if (!visible) return;

    if (initialReel && initialReel._id) {
      const type = initialReel.mediaType === 'image' ? 'image' : 'video';
      const existingMedia = initialReel.videoUrl || initialReel.mediaUrl || '';
      setMediaType(type);
      setVideoUrl(type === 'video' ? existingMedia : '');
      setImageUrl(type === 'image' ? existingMedia : '');
      setThumbnailUrl(initialReel.thumbnailUrl || '');
      setCaption(initialReel.caption || '');
      setDuration(initialReel.durationSeconds || 15);
      setVisibility(initialReel.visibility || 'public');
      setUploadedFileName('');
      setUploadProgress(0);
      setIsUploadingToCloud(false);
      setIsUploadingCover(false);
      setShowUrlInput(false);
    } else {
      resetAllFields();
    }
  }, [visible, initialReel]);

  const activeMediaUrl = (mediaType === 'image' ? imageUrl : videoUrl) || '';
  const hasSelectedMedia = Boolean(activeMediaUrl.trim());
  const activePreviewUrl = hasSelectedMedia
    ? mediaType === 'image'
      ? normalizeMediaUrl(imageUrl, 'image')
      : normalizeMediaUrl(thumbnailUrl || videoUrl, 'thumbnail')
    : '';

  const handleToggleHashtag = (tag) => {
    const cleanCaption = caption.trim();
    const regex = new RegExp(`(^|\\s)${tag}(\\s|$)`, 'i');
    if (regex.test(cleanCaption)) {
      const updated = cleanCaption.replace(regex, ' ').replace(/\s+/g, ' ').trim();
      setCaption(updated);
      return;
    }
    const next = cleanCaption ? `${cleanCaption} ${tag}` : tag;
    if (next.length <= 300) {
      setCaption(next);
    } else {
      onShowToast?.('Caption limit is 300 characters', 'error');
    }
  };

  const ensureMediaLibraryPermission = async (errorMessage) => {
    // Android 13+ uses the system photo picker (PickVisualMedia), which needs no READ_MEDIA_* permission.
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      return true;
    }
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      onShowToast?.(errorMessage, 'error');
      return false;
    }
    return true;
  };

  const handlePickFromGallery = async () => {
    try {
      const hasPermission = await ensureMediaLibraryPermission(
        'Permission to access device media is required'
      );
      if (!hasPermission) return;

      const pickerMediaType =
        mediaType === 'image'
          ? ImagePicker.MediaTypeOptions.Images
          : ImagePicker.MediaTypeOptions.Videos;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: pickerMediaType,
        allowsEditing: true,
        quality: 0.85,
        videoMaxDuration: 60,
      });

      if (result.canceled || !result.assets || !result.assets[0]) {
        return;
      }

      const asset = result.assets[0];

      if (mediaType === 'video' && asset.duration && asset.duration > 61000) {
        onShowToast?.('Video duration exceeds 60s. Please pick a clip under 60 seconds.', 'error');
        return;
      }

      setIsUploadingToCloud(true);
      setUploadProgress(0);
      setUploadedFileName(
        asset.fileName || (mediaType === 'video' ? 'reel_video.mp4' : 'reel_photo.jpg')
      );

      onShowToast?.('⏳ Uploading to Cloudinary fast CDN...', 'info');

      const cloudRes = await uploadToCloudinary(asset, (progress) => {
        setUploadProgress(progress);
      });

      if (cloudRes.mediaType === 'video') {
        setVideoUrl(cloudRes.url);
        setThumbnailUrl(cloudRes.thumbnailUrl || '');
        if (cloudRes.duration) {
          setDuration(Math.min(60, Math.max(5, Math.round(cloudRes.duration))));
        }
      } else {
        setImageUrl(cloudRes.url);
        setThumbnailUrl(cloudRes.url);
      }

      onShowToast?.('⚡ Uploaded from Gallery! Add caption & publish.', 'success');
    } catch (err) {
      console.error('Gallery pick & upload error:', err);
      onShowToast?.(err.message || 'Failed to upload from gallery', 'error');
    } finally {
      setIsUploadingToCloud(false);
    }
  };

  const handlePickCoverFromGallery = async () => {
    try {
      const hasPermission = await ensureMediaLibraryPermission(
        'Permission to access device photos is required'
      );
      if (!hasPermission) return;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.85,
      });

      if (result.canceled || !result.assets || !result.assets[0]) {
        return;
      }

      const asset = result.assets[0];
      setIsUploadingCover(true);
      setCoverUploadProgress(0);
      onShowToast?.('⏳ Uploading Cover Photo...', 'info');

      const cloudRes = await uploadToCloudinary(asset, (progress) => {
        setCoverUploadProgress(progress);
      });

      if (cloudRes.url) {
        setThumbnailUrl(cloudRes.url);
        onShowToast?.('🖼️ Cover Photo updated!', 'success');
      }
    } catch (err) {
      console.error('Cover upload error:', err);
      onShowToast?.(err.message || 'Failed to upload cover photo', 'error');
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleClearMedia = () => {
    if (mediaType === 'video') {
      setVideoUrl('');
      setThumbnailUrl('');
    } else {
      setImageUrl('');
      setThumbnailUrl('');
    }
    setUploadedFileName('');
    setUploadProgress(0);
  };

  const handlePublish = async () => {
    if (isEditMode) {
      setIsUploading(true);
      try {
        const finalCaption = caption.trim();
        await onUpdateReel?.(initialReel._id, {
          caption: finalCaption,
          visibility: visibility || 'public',
          thumbnailUrl: thumbnailUrl.trim() || initialReel.thumbnailUrl || '',
        });
        resetAllFields();
        onClose();
      } catch (err) {
        onShowToast?.(err.message || 'Failed to update reel', 'error');
      } finally {
        setIsUploading(false);
      }
      return;
    }

    if (mediaType === 'video' && !videoUrl.trim()) {
      onShowToast?.('Please select a video from your gallery first', 'error');
      return;
    }

    if (mediaType === 'image' && !imageUrl.trim()) {
      onShowToast?.('Please select a photo from your gallery first', 'error');
      return;
    }

    if (duration > 60 || duration <= 0) {
      onShowToast?.('Reel duration must be 60 seconds or less', 'error');
      return;
    }

    setIsUploading(true);
    try {
      const rawMedia = (mediaType === 'image' ? imageUrl : videoUrl).trim();
      const finalMediaUrl = normalizeMediaUrl(rawMedia, mediaType);
      const safeThumbnail =
        mediaType === 'image'
          ? normalizeMediaUrl(thumbnailUrl || rawMedia, 'image')
          : normalizeMediaUrl(
              thumbnailUrl &&
                !thumbnailUrl.toLowerCase().endsWith('.mp4') &&
                !thumbnailUrl.toLowerCase().endsWith('.mov')
                ? thumbnailUrl.trim()
                : rawMedia,
              'thumbnail'
            );

      const finalCaption =
        caption.trim() ||
        (mediaType === 'image' ? 'My showcase photo reel 📸' : 'My showcase reel 🚀');

      const result = await onSubmitReel?.({
        mediaType,
        mediaUrl: finalMediaUrl,
        videoUrl: finalMediaUrl,
        thumbnailUrl: safeThumbnail,
        caption: finalCaption,
        durationSeconds: duration || 15,
        visibility: visibility || 'public',
      });

      if (result !== false) {
        resetAllFields();
        onClose();
      }
    } catch (err) {
      onShowToast?.(err.message || 'Failed to upload reel', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalChassis}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.titleWrapper}>
              <Text style={styles.headerIcon}>{isEditMode ? '✏️' : mediaType === 'image' ? '🖼️' : '🎬'}</Text>
              <View>
                <Text style={styles.headerTitle}>
                  {isEditMode ? 'Edit Reel Details' : 'Create New Reel'}
                </Text>
                <Text style={styles.headerSubtitle}>
                  {isEditMode
                    ? 'Update caption, hashtags, cover or visibility'
                    : 'Pick from gallery, add caption & publish'}
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
            {/* Media Type Switcher (only in Create Mode) */}
            {!isEditMode && (
              <>
                <Text style={styles.sectionLabel}>Choose Reel Format</Text>
                <View style={styles.mediaTypeRow}>
                  <TouchableOpacity
                    style={[
                      styles.mediaTypeBtn,
                      mediaType === 'video' && styles.mediaTypeBtnActive,
                    ]}
                    onPress={() => {
                      setMediaType('video');
                      setUploadedFileName('');
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.mediaTypeIcon}>📹</Text>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.mediaTypeTitle,
                          mediaType === 'video' && styles.mediaTypeTitleActive,
                        ]}
                      >
                        Video Reel
                      </Text>
                      <Text style={styles.mediaTypeSub}>MP4 clip • Up to 60s</Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.mediaTypeBtn,
                      mediaType === 'image' && styles.mediaTypeBtnActive,
                    ]}
                    onPress={() => {
                      setMediaType('image');
                      setUploadedFileName('');
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.mediaTypeIcon}>🖼️</Text>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.mediaTypeTitle,
                          mediaType === 'image' && styles.mediaTypeTitleActive,
                        ]}
                      >
                        Photo Reel
                      </Text>
                      <Text style={styles.mediaTypeSub}>Image card • High res</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </>
            )}

            {/* Gallery Picker / Preview Area */}
            {!isEditMode && !hasSelectedMedia ? (
              <TouchableOpacity
                style={[styles.emptyDropzone, isUploadingToCloud && styles.galleryPickerCardDisabled]}
                onPress={handlePickFromGallery}
                disabled={isUploadingToCloud}
                activeOpacity={0.85}
              >
                <View style={styles.emptyDropzoneIconBox}>
                  {isUploadingToCloud ? (
                    <ActivityIndicator size="large" color="#10b981" />
                  ) : (
                    <Text style={styles.emptyDropzoneIcon}>
                      {mediaType === 'video' ? '🎬' : '📷'}
                    </Text>
                  )}
                </View>
                <Text style={styles.emptyDropzoneTitle}>
                  {isUploadingToCloud
                    ? `Uploading... ${uploadProgress}%`
                    : mediaType === 'video'
                    ? 'Select Video from Gallery'
                    : 'Select Photo from Gallery'}
                </Text>
                <Text style={styles.emptyDropzoneSub}>
                  {mediaType === 'video'
                    ? 'Tap here to pick a video clip (max 60s) from your device'
                    : 'Tap here to pick a high-resolution photo from your device'}
                </Text>
                {!isUploadingToCloud && (
                  <View style={styles.emptyDropzoneBtn}>
                    <Text style={styles.emptyDropzoneBtnText}>Choose from Gallery →</Text>
                  </View>
                )}
              </TouchableOpacity>
            ) : (
              <>
                {/* Media Preview Card */}
                {Boolean(activePreviewUrl) && (
                  <View style={styles.previewContainer}>
                    <Image
                      source={{ uri: activePreviewUrl }}
                      style={styles.previewImage}
                      resizeMode="cover"
                    />
                    <View style={styles.previewOverlay}>
                      <View style={styles.durationBadge}>
                        <Text style={styles.durationBadgeText}>
                          {mediaType === 'image' ? '🖼️ Photo' : `📹 ${duration}s`}
                        </Text>
                      </View>
                      <View style={styles.visibilityBadge}>
                        <Text style={styles.visibilityBadgeText}>
                          {visibility === 'public'
                            ? '🌐 Public'
                            : visibility === 'profile-only'
                            ? '👤 Profile Only'
                            : '🔒 Private'}
                        </Text>
                      </View>
                    </View>
                  </View>
                )}

                {/* Change / Remove Media Strip (Create Mode) */}
                {!isEditMode && (
                  <View style={styles.mediaActionsRow}>
                    <TouchableOpacity
                      style={styles.replaceMediaBtn}
                      onPress={handlePickFromGallery}
                      disabled={isUploadingToCloud}
                      activeOpacity={0.8}
                    >
                      {isUploadingToCloud ? (
                        <ActivityIndicator size="small" color="#10b981" />
                      ) : (
                        <Text style={styles.replaceMediaBtnText}>🔄 Change from Gallery</Text>
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.removeMediaBtn}
                      onPress={handleClearMedia}
                      disabled={isUploadingToCloud}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.removeMediaBtnText}>✕ Clear</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}

            {/* Live Cloudinary Upload Progress Bar */}
            {isUploadingToCloud && (
              <View style={styles.uploadProgressBox}>
                <View style={styles.uploadProgressHeader}>
                  <Text style={styles.uploadProgressTitle}>Uploading to Cloudinary CDN...</Text>
                  <Text style={styles.uploadProgressPercent}>{uploadProgress}%</Text>
                </View>
                <View style={styles.uploadProgressBarTrack}>
                  <View style={[styles.uploadProgressBarFill, { width: `${uploadProgress}%` }]} />
                </View>
                {Boolean(uploadedFileName) && (
                  <Text style={styles.uploadProgressFileName} numberOfLines={1}>
                    📁 {uploadedFileName}
                  </Text>
                )}
              </View>
            )}

            {/* Collapsible Direct/Drive URL Option (Non-breaking) */}
            {!isEditMode && (
              <View style={styles.urlToggleSection}>
                <TouchableOpacity
                  onPress={() => setShowUrlInput((prev) => !prev)}
                  style={styles.urlToggleBtn}
                  activeOpacity={0.75}
                >
                  <Text style={styles.urlToggleText}>
                    {showUrlInput
                      ? '− Hide URL input'
                      : '+ Or paste Google Drive / Direct media URL'}
                  </Text>
                </TouchableOpacity>

                {showUrlInput && (
                  <View style={{ marginTop: 8 }}>
                    <TextInput
                      style={[styles.inputField, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: colors.text }]}
                      value={mediaType === 'image' ? imageUrl : videoUrl}
                      onChangeText={mediaType === 'image' ? setImageUrl : setVideoUrl}
                      placeholder={
                        mediaType === 'image'
                          ? 'Paste Google Drive image link or direct JPG/PNG URL'
                          : 'Paste Google Drive video link or direct MP4 URL'
                      }
                      placeholderTextColor="#64748b"
                      autoCapitalize="none"
                    />
                    {isGoogleDriveUrl(activeMediaUrl) && (
                      <View style={styles.driveNoticeBox}>
                        <Text style={styles.driveNoticeIcon}>🟢</Text>
                        <Text style={styles.driveNoticeSub}>
                          Google Drive link detected. Ensure sharing is set to "Anyone with the link".
                        </Text>
                      </View>
                    )}
                  </View>
                )}
              </View>
            )}

            {/* Caption & Hashtags Editor (Available both during upload & after upload) */}
            <View style={styles.captionHeader}>
              <Text style={styles.sectionLabel}>Caption & Hashtags</Text>
              <Text style={styles.charCount}>{caption.length} / 300</Text>
            </View>
            <TextInput
              style={[styles.inputField, styles.captionInput, isLight && { backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: colors.text }]}
              value={caption}
              onChangeText={setCaption}
              placeholder={
                mediaType === 'image'
                  ? "Write a caption... e.g. My latest work #design #portfolio"
                  : "Write a caption... e.g. Quick demo #tech #creator"
              }
              placeholderTextColor="#64748b"
              multiline={true}
              numberOfLines={3}
              maxLength={300}
            />

            {/* Quick Hashtag Chips */}
            <View style={styles.hashtagChipsRow}>
              {QUICK_HASHTAGS.map((tag) => {
                const isSelected = new RegExp(`(^|\\s)${tag}(\\s|$)`, 'i').test(caption);
                return (
                  <TouchableOpacity
                    key={tag}
                    style={[styles.hashtagChip, isSelected && styles.hashtagChipActive]}
                    onPress={() => handleToggleHashtag(tag)}
                    activeOpacity={0.75}
                  >
                    <Text style={[styles.hashtagChipText, isSelected && styles.hashtagChipTextActive]}>
                      {tag}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Cover Photo Card (Clean, non-clipping layout) */}
            {(hasSelectedMedia || isEditMode) && (
              <View style={styles.coverCardContainer}>
                <View style={styles.coverCardHeader}>
                  <Text style={styles.sectionLabel}>Cover Photo (Thumbnail)</Text>
                  {Boolean(thumbnailUrl) && thumbnailUrl.includes('cloudinary.com') && (
                    <View style={styles.customCoverBadge}>
                      <Text style={styles.customCoverBadgeText}>✓ Custom Cover</Text>
                    </View>
                  )}
                </View>

                <View style={styles.coverCardBody}>
                  {Boolean(activePreviewUrl) && (
                    <Image
                      source={{ uri: activePreviewUrl }}
                      style={styles.coverPreviewThumb}
                      resizeMode="cover"
                    />
                  )}

                  <View style={styles.coverActionCol}>
                    <Text style={styles.coverActionTitle}>
                      {mediaType === 'video' ? 'Video Cover / Poster' : 'Photo Cover'}
                    </Text>
                    <Text style={styles.coverActionDesc}>
                      Pick a custom thumbnail from your gallery
                    </Text>

                    <TouchableOpacity
                      style={[
                        styles.coverPickerButton,
                        isUploadingCover && styles.galleryPickerCardDisabled,
                      ]}
                      onPress={handlePickCoverFromGallery}
                      disabled={isUploadingCover}
                      activeOpacity={0.8}
                    >
                      {isUploadingCover ? (
                        <ActivityIndicator size="small" color="#10b981" />
                      ) : (
                        <Text style={styles.coverPickerBtnText}>🖼️ Upload Cover from Gallery</Text>
                      )}
                    </TouchableOpacity>

                    {isUploadingCover && (
                      <View style={styles.coverProgressTrack}>
                        <View
                          style={[styles.coverProgressFill, { width: `${coverUploadProgress}%` }]}
                        />
                      </View>
                    )}
                  </View>
                </View>
              </View>
            )}

            {/* Duration Selector (Create Mode + Video only) */}
            {!isEditMode && mediaType === 'video' && (
              <>
                <Text style={styles.sectionLabel}>Display Duration Limit</Text>
                <View style={styles.durationRow}>
                  {[15, 30, 45, 60].map((d) => (
                    <TouchableOpacity
                      key={d}
                      style={[styles.durBtn, duration === d && styles.durBtnActive]}
                      onPress={() => setDuration(d)}
                    >
                      <Text style={[styles.durBtnText, duration === d && styles.durBtnTextActive]}>
                        {d}s
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {/* Visibility Selector */}
            <Text style={styles.sectionLabel}>Audience Visibility</Text>
            <View style={styles.visibilityRow}>
              {[
                { id: 'public', label: 'Public Feed', desc: 'Visible to everyone' },
                { id: 'profile-only', label: 'Profile Only', desc: 'Profile visitors' },
                { id: 'private', label: 'Private', desc: 'Only you' },
              ].map((v) => (
                <TouchableOpacity
                  key={v.id}
                  style={[
                    styles.visOptionBtn,
                    visibility === v.id && styles.visOptionBtnActive,
                  ]}
                  onPress={() => setVisibility(v.id)}
                >
                  <Text
                    style={[
                      styles.visOptionTitle,
                      visibility === v.id && styles.visOptionTitleActive,
                    ]}
                  >
                    {v.label}
                  </Text>
                  <Text style={styles.visOptionDesc}>{v.desc}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          {/* Action Bar */}
          <View style={styles.bottomBar}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={onClose}
              disabled={isUploading}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.publishBtn,
                (isUploading || isUploadingToCloud || (!isEditMode && !hasSelectedMedia)) &&
                  styles.publishBtnDisabled,
              ]}
              onPress={handlePublish}
              disabled={isUploading || isUploadingToCloud || (!isEditMode && !hasSelectedMedia)}
            >
              {isUploading ? (
                <ActivityIndicator size="small" color="#020617" />
              ) : (
                <Text style={styles.publishBtnText}>
                  {isEditMode
                    ? '💾 Save Changes'
                    : `🚀 Publish ${mediaType === 'image' ? 'Photo Reel' : 'Video Reel'}`}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalChassis: {
    width: '100%',
    maxWidth: 560,
    backgroundColor: '#0f172a',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    maxHeight: '90%',
    paddingBottom: 20,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  titleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  headerIcon: {
    fontSize: 22,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#ffffff',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: 'bold',
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94a3b8',
    marginBottom: 8,
    marginTop: 4,
  },
  mediaTypeRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  mediaTypeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    padding: 12,
  },
  mediaTypeBtnActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderColor: '#10b981',
  },
  mediaTypeIcon: {
    fontSize: 20,
  },
  mediaTypeTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#cbd5e1',
  },
  mediaTypeTitleActive: {
    color: '#34d399',
  },
  mediaTypeSub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 2,
  },
  emptyDropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(16, 185, 129, 0.5)',
    backgroundColor: 'rgba(16, 185, 129, 0.06)',
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyDropzoneIconBox: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyDropzoneIcon: {
    fontSize: 26,
  },
  emptyDropzoneTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 4,
    textAlign: 'center',
  },
  emptyDropzoneSub: {
    fontSize: 12,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 17,
    marginBottom: 14,
  },
  emptyDropzoneBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#10b981',
  },
  emptyDropzoneBtnText: {
    color: '#020617',
    fontSize: 12,
    fontWeight: '800',
  },
  galleryPickerCardDisabled: {
    opacity: 0.6,
  },
  previewContainer: {
    width: '100%',
    height: 210,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#020617',
    marginBottom: 10,
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewOverlay: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  durationBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  durationBadgeText: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: 'bold',
  },
  visibilityBadge: {
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  visibilityBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  mediaActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  replaceMediaBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  replaceMediaBtnText: {
    color: '#34d399',
    fontSize: 12,
    fontWeight: '800',
  },
  removeMediaBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(244, 63, 94, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(244, 63, 94, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeMediaBtnText: {
    color: '#fb7185',
    fontSize: 12,
    fontWeight: '700',
  },
  uploadProgressBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
    padding: 12,
    marginBottom: 14,
  },
  uploadProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  uploadProgressTitle: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '700',
  },
  uploadProgressPercent: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '800',
  },
  uploadProgressBarTrack: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  uploadProgressBarFill: {
    height: '100%',
    backgroundColor: '#38bdf8',
    borderRadius: 3,
  },
  uploadProgressFileName: {
    color: '#94a3b8',
    fontSize: 10,
  },
  urlToggleSection: {
    marginBottom: 14,
  },
  urlToggleBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  urlToggleText: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '700',
  },
  driveNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    gap: 8,
  },
  driveNoticeIcon: {
    fontSize: 12,
  },
  driveNoticeSub: {
    flex: 1,
    fontSize: 10,
    color: '#94a3b8',
  },
  inputField: {
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
    color: '#ffffff',
    marginBottom: 10,
  },
  captionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  charCount: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  captionInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  hashtagChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  hashtagChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  hashtagChipActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: '#10b981',
  },
  hashtagChipText: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '700',
  },
  hashtagChipTextActive: {
    color: '#34d399',
  },
  coverCardContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
  },
  coverCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  customCoverBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#10b981',
  },
  customCoverBadgeText: {
    color: '#34d399',
    fontSize: 10,
    fontWeight: '700',
  },
  coverCardBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  coverPreviewThumb: {
    width: 60,
    height: 76,
    borderRadius: 10,
    backgroundColor: '#020617',
    borderWidth: 1.5,
    borderColor: '#10b981',
  },
  coverActionCol: {
    flex: 1,
  },
  coverActionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 2,
  },
  coverActionDesc: {
    fontSize: 11,
    color: '#94a3b8',
    lineHeight: 15,
    marginBottom: 8,
  },
  coverPickerButton: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderWidth: 1,
    borderColor: '#10b981',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  coverPickerBtnText: {
    color: '#34d399',
    fontSize: 11,
    fontWeight: '800',
  },
  coverProgressTrack: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 6,
  },
  coverProgressFill: {
    height: '100%',
    backgroundColor: '#10b981',
  },
  durationRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  durBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
  },
  durBtnActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: '#10b981',
  },
  durBtnText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '700',
  },
  durBtnTextActive: {
    color: '#34d399',
  },
  visibilityRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  visOptionBtn: {
    flex: 1,
    padding: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  visOptionBtnActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: '#10b981',
  },
  visOptionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#cbd5e1',
    marginBottom: 2,
  },
  visOptionTitleActive: {
    color: '#34d399',
  },
  visOptionDesc: {
    fontSize: 9,
    color: '#64748b',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
  },
  cancelBtnText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '700',
  },
  publishBtn: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#10b981',
    alignItems: 'center',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  publishBtnDisabled: {
    opacity: 0.45,
  },
  publishBtnText: {
    color: '#020617',
    fontSize: 13,
    fontWeight: '800',
  },
});
