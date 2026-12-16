import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../api/client';
import StudioEssentialsPanel from '../components/dashboard/StudioEssentialsPanel';
import { getDomainConfig } from '../config/domainConfig';
import QRCodeImage from '../components/QRCodeImage';
import {
  User,
  Camera,
  CheckCircle,
  AlertCircle,
  QrCode,
  Globe,
  Share2,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Lock,
  Sparkles,
  Video,
  Copy,
  ExternalLink,
  BarChart3,
  TrendingUp,
  Palette,
  Eye,
  MousePointer,
  Inbox,
  MessageSquare,
  Check,
  Smartphone,
  X,
  Mail,
  Clock,
  Layers,
  Shield,
  Wand2,
  ShieldAlert,
  Play,
  Heart,
  Download,
  Pencil,
  UploadCloud,
  FolderOpen,
  Image as ImageIcon,
  RefreshCw,
  CheckCircle2,
  Coins,
  Rocket,
  Gift,
  Sun,
  Moon,
} from 'lucide-react';
import { useToast } from '../components/Toast';
import MobileDeviceFrame from '../components/MobileDeviceFrame';
import BoostReelModal from '../components/BoostReelModal';
import { uploadToCloudinary } from '../utils/cloudinary';

const DashboardPage = () => {
  const { user, profile, updateProfileState, logout, openWallet } = useAuth();
  const { isLight, setThemeMode } = useTheme();
  const [boostModalReel, setBoostModalReel] = useState(null);
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(
    () => searchParams.get('welcome') === '1'
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sections, setSections] = useState([]);
  const [myReels, setMyReels] = useState([]);
  const [allowDiscovery, setAllowDiscovery] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Active Studio Tab: 'essentials' | 'profile' | 'sections' | 'reels' | 'privacy' | 'inquiries' | 'analytics'
  const [activeStudioTab, setActiveStudioTab] = useState('essentials');
  const [privacySubTab, setPrivacySubTab] = useState('preferences'); // 'preferences' | 'account'
  const [deactivateChecked, setDeactivateChecked] = useState(false);
  const [confirmingDeactivate, setConfirmingDeactivate] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

  // Inquiries State
  const [inquiries, setInquiries] = useState([]);
  const [unreadInquiries, setUnreadInquiries] = useState(0);
  const [inquiryFilter, setInquiryFilter] = useState('all');

  // Analytics state
  const [analytics, setAnalytics] = useState({
    totalViews: 0,
    totalClicks: 0,
    recentViews: [],
    topLinks: [],
  });

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    bio: '',
    city: '',
    profileType: 'Personal',
    category: 'IT & Software',
    customCategory: '',
    subCategory: '',
    domainFields: {},
    customFields: [],
    businessName: '',
    heroHeadline: '',
    tagline: '',
    coverPhotoUrl: '',
    timing: '',
    address: '',
    googleMapsUrl: '',
    whatsappNumber: '',
    bookingUrl: '',
    upiId: '',
    gstNumber: '',
    highlights: [
      { icon: '⭐', title: '', subtitle: '' },
      { icon: '🤝', title: '', subtitle: '' },
      { icon: '⚡', title: '', subtitle: '' },
      { icon: '📍', title: '', subtitle: '' },
    ],
    galleryImages: [],
    contactEmail: '',
    contactPhone: '',
    showEmail: false,
    showPhone: false,
    theme: 'default',
    github: '',
    linkedin: '',
    instagram: '',
    youtube: '',
    twitter: '',
    website: '',
  });

  // Section modal state
  const [newSectionModal, setNewSectionModal] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState(null);
  const [uploadingSectionImages, setUploadingSectionImages] = useState(false);
  const [sectionItemInput, setSectionItemInput] = useState('');
  const [sectionForm, setSectionForm] = useState({
    type: 'about',
    title: 'About Me',
    text: '',
    itemsString: '',
    itemsList: [],
    images: [],
  });

  const SECTION_TYPE_DEFAULTS = {
    about: 'About Us',
    business_info: 'Business Information',
    skills: 'Skills & Expertise',
    services: 'Our Services',
    products: 'Products & Catalog',
    portfolio: 'Portfolio & Projects',
    experience: 'Experience & Milestones',
    education: 'Education & Certifications',
    achievements: 'Achievements & Awards',
    faq: 'Frequently Asked Questions',
  };

  const ITEM_CAPABLE_TYPES = new Set([
    'skills',
    'services',
    'products',
    'portfolio',
    'experience',
    'education',
    'achievements',
  ]);

  // Reel modal state
  const [reelModal, setReelModal] = useState(false);
  const [reelForm, setReelForm] = useState({
    videoUrl: '',
    thumbnailUrl: '',
    mediaType: 'video',
    caption: '',
    durationSeconds: 15,
    visibility: 'public',
  });
  const [uploadingReelFile, setUploadingReelFile] = useState(false);
  const [reelUploadProgress, setReelUploadProgress] = useState(0);
  const [uploadedReelFileName, setUploadedReelFileName] = useState('');
  const [reelUploadSource, setReelUploadSource] = useState('gallery'); // 'gallery' | 'url'
  const [reelFilePreviewUrl, setReelFilePreviewUrl] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const reelFileInputRef = useRef(null);
  const photoFileInputRef = useRef(null);

  // Edit Reel modal state
  const [editReelModal, setEditReelModal] = useState(false);
  const [editingReel, setEditingReel] = useState(null);
  const [editReelForm, setEditReelForm] = useState({
    caption: '',
    visibility: 'public',
    thumbnailUrl: '',
  });

  // AI Bio Helper State
  const [aiBioModal, setAiBioModal] = useState(false);
  const [aiBioTone, setAiBioTone] = useState('professional');
  const [aiBioKeywords, setAiBioKeywords] = useState('');
  const [aiBioSuggestions, setAiBioSuggestions] = useState([]);
  const [aiBioLoading, setAiBioLoading] = useState(false);

  // AI Caption Helper State
  const [aiCaptionModal, setAiCaptionModal] = useState(false);
  const [aiCaptionTopic, setAiCaptionTopic] = useState('');
  const [aiCaptionTone, setAiCaptionTone] = useState('engaging');
  const [aiCaptionSuggestions, setAiCaptionSuggestions] = useState([]);
  const [aiCaptionLoading, setAiCaptionLoading] = useState(false);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const [resProfile, resDiscovery, resAnalytics, resInquiries, resReels] = await Promise.all([
        api.get('/profiles/me'),
        api.get('/discovery/settings'),
        api.get('/profiles/me/analytics').catch(() => ({ data: { success: false } })),
        api.get('/profiles/me/inquiries').catch(() => ({ data: { success: false } })),
        api.get('/reels/my-reels').catch(() => ({ data: { success: false } })),
      ]);

      if (resProfile.data?.success) {
        const p = resProfile.data.data.profile;
        setSections(resProfile.data.data.sections || []);
        updateProfileState(p);

        setFormData({
          name: p.name || '',
          username: p.username || '',
          bio: p.bio || '',
          city: p.city || '',
          profileType: p.profileType || 'Personal',
          category: p.category || 'IT & Software',
          customCategory: p.customCategory || '',
          subCategory: p.subCategory || '',
          domainFields: p.businessDetails?.domainFields && typeof p.businessDetails.domainFields === 'object'
            ? p.businessDetails.domainFields
            : {},
          customFields: Array.isArray(p.businessDetails?.customFields)
            ? p.businessDetails.customFields
            : [],
          businessName: p.businessDetails?.businessName || '',
          heroHeadline: p.businessDetails?.heroHeadline || '',
          tagline: p.businessDetails?.tagline || '',
          coverPhotoUrl: p.businessDetails?.coverPhotoUrl || '',
          timing: p.businessDetails?.timing || '',
          address: p.businessDetails?.address || '',
          googleMapsUrl: p.businessDetails?.googleMapsUrl || '',
          whatsappNumber: p.businessDetails?.whatsappNumber || '',
          bookingUrl: p.businessDetails?.bookingUrl || '',
          upiId: p.businessDetails?.upiId || '',
          gstNumber: p.businessDetails?.gstNumber || '',
          highlights:
            Array.isArray(p.businessDetails?.highlights) && p.businessDetails.highlights.length > 0
              ? p.businessDetails.highlights
              : [
                  { icon: '⭐', title: '', subtitle: '' },
                  { icon: '🤝', title: '', subtitle: '' },
                  { icon: '⚡', title: '', subtitle: '' },
                  { icon: '📍', title: '', subtitle: '' },
                ],
          galleryImages: Array.isArray(p.businessDetails?.galleryImages)
            ? p.businessDetails.galleryImages
            : [],
          contactEmail: p.contactDetails?.email || '',
          contactPhone: p.contactDetails?.phone || '',
          showEmail: !!p.contactDetails?.showEmail,
          showPhone: !!p.contactDetails?.showPhone,
          theme: p.theme || 'default',
          github: p.socialLinks?.find((s) => s.platform === 'github')?.url || '',
          linkedin: p.socialLinks?.find((s) => s.platform === 'linkedin')?.url || '',
          instagram: p.socialLinks?.find((s) => s.platform === 'instagram')?.url || '',
          youtube: p.socialLinks?.find((s) => s.platform === 'youtube')?.url || '',
          twitter: p.socialLinks?.find((s) => s.platform === 'twitter')?.url || '',
          website: p.socialLinks?.find((s) => s.platform === 'website')?.url || '',
        });
      }

      if (resDiscovery.data?.success) {
        setAllowDiscovery(resDiscovery.data.data.allowDiscovery);
      }

      if (resAnalytics.data?.success) {
        setAnalytics(resAnalytics.data.data);
      }

      if (resInquiries.data?.success) {
        setInquiries(resInquiries.data.data.inquiries || []);
        setUnreadInquiries(resInquiries.data.data.unreadCount || 0);
      }

      if (resReels.data?.success) {
        setMyReels(resReels.data.data.reels || []);
      }
    } catch (err) {
      setErrorMsg('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateInquiryStatus = async (id, status) => {
    try {
      const res = await api.put(`/profiles/me/inquiries/${id}/status`, { status });
      if (res.data?.success) {
        setInquiries((prev) =>
          prev.map((i) => (i._id === id ? { ...i, status } : i))
        );
        if (status === 'read') {
          setUnreadInquiries((c) => Math.max(0, c - 1));
        }
        toast.success(`Inquiry marked as ${status}`);
      }
    } catch (err) {
      toast.error('Failed to update inquiry status');
    }
  };

  const handleExportInquiriesCSV = () => {
    if (!inquiries || inquiries.length === 0) {
      toast.error('No inquiries available to export');
      return;
    }
    const headers = ['Date', 'Sender Name', 'Sender Email', 'Sender Phone', 'Subject', 'Status', 'Message'];
    const rows = inquiries.map((inq) => [
      `"${new Date(inq.createdAt || Date.now()).toLocaleDateString()}"`,
      `"${(inq.senderName || '').replace(/"/g, '""')}"`,
      `"${(inq.senderEmail || '').replace(/"/g, '""')}"`,
      `"${(inq.senderPhone || '').replace(/"/g, '""')}"`,
      `"${(inq.subject || 'General Inquiry').replace(/"/g, '""')}"`,
      `"${inq.status || 'unread'}"`,
      `"${(inq.message || '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `leads_export_${profile?.username || 'business'}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Leads CSV exported successfully!');
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      
      const socialLinks = [
        { platform: 'github', url: formData.github },
        { platform: 'linkedin', url: formData.linkedin },
        { platform: 'instagram', url: formData.instagram },
        { platform: 'youtube', url: formData.youtube },
        { platform: 'twitter', url: formData.twitter },
        { platform: 'website', url: formData.website },
      ].filter((s) => s.url && s.url.trim().length > 0);
  
      const res = await api.put('/profiles/me', {
        socialLinks,
        name: formData.name,
        username: formData.username,
        bio: formData.bio,
        city: formData.city,
        profileType: formData.profileType,
        category: formData.category,
        customCategory: formData.customCategory || '',
        subCategory: formData.subCategory,
        businessDetails: {
          businessName: formData.businessName || '',
          heroHeadline: formData.heroHeadline || '',
          tagline: formData.tagline || '',
          coverPhotoUrl: formData.coverPhotoUrl || '',
          timing: formData.timing || '',
          address: formData.address || '',
          googleMapsUrl: formData.googleMapsUrl || '',
          whatsappNumber: formData.whatsappNumber || '',
          bookingUrl: formData.bookingUrl || '',
          upiId: formData.upiId || '',
          gstNumber: formData.gstNumber || '',
          highlights: (formData.highlights || []).filter((h) => h && (h.title?.trim() || h.subtitle?.trim())),
          galleryImages: (formData.galleryImages || []).filter((g) => g && g.url?.trim()),
          domainFields: formData.domainFields || {},
          customFields: (formData.customFields || []).filter((f) => f && f.label?.trim() && f.value?.trim()),
        },
        theme: formData.theme,
        contactDetails: {
          email: formData.contactEmail,
          phone: formData.contactPhone,
          showEmail: formData.showEmail,
          showPhone: formData.showPhone,
        },
      });

      if (res.data?.success) {
        updateProfileState(res.data.data);
        setSuccessMsg('Profile details saved successfully!');
        toast.success('Profile updated successfully!');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleThemeChange = async (themeId) => {
    setFormData((prev) => ({ ...prev, theme: themeId }));
    try {
      const res = await api.put('/profiles/me', { theme: themeId });
      if (res.data?.success) {
        updateProfileState(res.data.data);
        toast.success(`Theme updated to ${themeId}`);
      }
    } catch (err) {
      toast.error('Failed to change theme');
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file (JPG, PNG, WebP)');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      toast.error('Profile photo size cannot exceed 15MB');
      return;
    }

    try {
      toast.info('Uploading photo directly to Cloudinary CDN...');
      const cloudResult = await uploadToCloudinary(file, null, 'profiles');
      const photoUrl = cloudResult.url || cloudResult.secure_url || cloudResult.rawUrl;

      // Persist Cloudinary URL to backend profile
      const res = await api.put('/profiles/me', { photoUrl });
      if (res.data?.success) {
        updateProfileState({ ...profile, photoUrl });
        setFormData((prev) => ({ ...prev, photoUrl }));
        toast.success('⚡ Profile photo saved to Cloudinary CDN!');
      } else {
        // Fallback to backend photo endpoint
        const data = new FormData();
        data.append('photo', file);
        const fallbackRes = await api.post('/profiles/me/photo', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (fallbackRes.data?.success) {
          updateProfileState({ ...profile, photoUrl: fallbackRes.data.data.photoUrl });
          toast.success('Profile photo uploaded!');
        }
      }
    } catch (err) {
      console.error('Cloudinary photo upload error, using backend fallback:', err);
      try {
        const data = new FormData();
        data.append('photo', file);
        const fallbackRes = await api.post('/profiles/me/photo', data, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        if (fallbackRes.data?.success) {
          updateProfileState({ ...profile, photoUrl: fallbackRes.data.data.photoUrl });
          toast.success('Profile photo uploaded!');
        }
      } catch (fbErr) {
        toast.error('Failed to upload photo');
      }
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      toast.info('Uploading cover photo from gallery...');
      const cloudResult = await uploadToCloudinary(file, null, 'covers');
      if (cloudResult?.url) {
        setFormData((prev) => ({ ...prev, coverPhotoUrl: cloudResult.url }));
        toast.success('Cover photo uploaded! Click Save Changes to publish.');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to upload cover photo');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleGalleryFilesUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingGallery(true);
    try {
      toast.info(`Uploading ${files.length} photo${files.length > 1 ? 's' : ''} from gallery...`);
      const uploaded = [];
      for (const file of files.slice(0, 8)) {
        const cloudResult = await uploadToCloudinary(file, null, 'gallery');
        if (cloudResult?.url) {
          uploaded.push({ url: cloudResult.url, caption: '' });
        }
      }
      if (uploaded.length > 0) {
        setFormData((prev) => ({
          ...prev,
          galleryImages: [...(prev.galleryImages || []), ...uploaded].slice(0, 12),
        }));
        toast.success(`${uploaded.length} gallery photo${uploaded.length > 1 ? 's' : ''} added! Click Save Changes.`);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to upload gallery photo');
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  };

  const handleDiscoveryToggle = async (e) => {
    const nextVal = e.target.checked;
    setAllowDiscovery(nextVal);
    try {
      await api.put('/discovery/settings', { allowDiscovery: nextVal });
      toast.success(nextVal ? 'Phone discovery enabled' : 'Phone discovery disabled');
    } catch (err) {
      setAllowDiscovery(!nextVal);
      toast.error('Failed to update discovery settings');
    }
  };

  const handlePublishToggle = async () => {
    try {
      if (profile?.status === 'published') {
        const res = await api.put('/profiles/me', { status: 'draft' });
        if (res.data?.success) {
          updateProfileState({ ...profile, status: 'draft' });
          toast.info('Profile unpublished (Draft mode)');
        }
      } else {
        const res = await api.post('/profiles/me/publish');
        if (res.data?.success) {
          updateProfileState(res.data.data);
          toast.success('🎉 Your profile is now published and live!');
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to toggle publish status');
    }
  };

  const openAddSectionModal = () => {
    setEditingSectionId(null);
    setSectionItemInput('');
    setSectionForm({
      type: 'about',
      title: 'About Us',
      text: '',
      itemsString: '',
      itemsList: [],
      images: [],
    });
    setNewSectionModal(true);
  };

  const openEditSectionModal = (sec) => {
    const existingImages = Array.isArray(sec.content?.images) && sec.content.images.length > 0
      ? sec.content.images
      : sec.content?.imageUrl
      ? [sec.content.imageUrl]
      : [];
    const parsedItems = Array.isArray(sec.content?.items)
      ? sec.content.items
          .map((it) => (typeof it === 'string' ? it : it?.title || it?.name || it?.role || ''))
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    setEditingSectionId(sec._id);
    setSectionItemInput('');
    setSectionForm({
      type: sec.type || 'about',
      title: sec.title || '',
      text: sec.content?.text || '',
      itemsString: parsedItems.join(', '),
      itemsList: parsedItems,
      images: existingImages,
    });
    setNewSectionModal(true);
  };

  const handleAddSectionItem = () => {
    const parts = sectionItemInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setSectionForm((prev) => {
      const existing = new Set(prev.itemsList || []);
      const merged = [...(prev.itemsList || [])];
      parts.forEach((p) => {
        if (!existing.has(p)) {
          existing.add(p);
          merged.push(p);
        }
      });
      return { ...prev, itemsList: merged, itemsString: merged.join(', ') };
    });
    setSectionItemInput('');
  };

  const handleSectionImagesUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingSectionImages(true);
    try {
      const uploadedUrls = [];
      for (const file of files.slice(0, 4 - (sectionForm.images?.length || 0))) {
        let imageUrl = '';
        try {
          const cloudResult = await uploadToCloudinary(file, null, 'sections');
          if (cloudResult?.url) imageUrl = cloudResult.url;
        } catch {
          // Fallback to backend section image upload endpoint
          const fd = new FormData();
          fd.append('photo', file);
          const fallbackRes = await api.post('/profiles/me/sections/upload-image', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          imageUrl = fallbackRes.data?.data?.url || '';
        }
        if (imageUrl) uploadedUrls.push(imageUrl);
      }
      if (uploadedUrls.length > 0) {
        setSectionForm((prev) => ({
          ...prev,
          images: [...(prev.images || []), ...uploadedUrls].slice(0, 6),
        }));
        toast.success(`${uploadedUrls.length} image${uploadedUrls.length > 1 ? 's' : ''} uploaded!`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to upload section image');
    } finally {
      setUploadingSectionImages(false);
      e.target.value = '';
    }
  };

  const handleAddSection = async (e) => {
    e.preventDefault();
    if (!sectionForm.title.trim()) {
      toast.error('Please enter a section title.');
      return;
    }
    try {
      const images = (sectionForm.images || []).filter(Boolean);
      const imagePayload = images.length > 0 ? { imageUrl: images[0], images } : {};
      const pendingItems = sectionItemInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const finalItems = Array.from(new Set([...(sectionForm.itemsList || []), ...pendingItems]));
      const content =
        ITEM_CAPABLE_TYPES.has(sectionForm.type) || finalItems.length > 0
          ? {
              ...(finalItems.length > 0 ? { items: finalItems } : {}),
              ...(sectionForm.text.trim() ? { text: sectionForm.text.trim() } : {}),
              ...imagePayload,
            }
          : {
              text: sectionForm.text.trim(),
              ...imagePayload,
            };

      if (editingSectionId) {
        const res = await api.put(`/profiles/me/sections/${editingSectionId}`, {
          type: sectionForm.type,
          title: sectionForm.title.trim(),
          content,
        });
        if (res.data?.success) {
          setSections(sections.map((s) => (s._id === editingSectionId ? res.data.data : s)));
          setNewSectionModal(false);
          setEditingSectionId(null);
          setSectionItemInput('');
          setSectionForm({ type: 'about', title: 'About Us', text: '', itemsString: '', itemsList: [], images: [] });
          toast.success('Section updated successfully!');
          fetchProfileData();
        }
      } else {
        const res = await api.post('/profiles/me/sections', {
          type: sectionForm.type,
          title: sectionForm.title.trim(),
          content,
        });

        if (res.data?.success) {
          setSections([...sections, res.data.data]);
          setNewSectionModal(false);
          setSectionItemInput('');
          setSectionForm({ type: 'about', title: 'About Us', text: '', itemsString: '', itemsList: [], images: [] });
          toast.success('Section added successfully!');
          fetchProfileData();
        }
      }
    } catch (err) {
      toast.error(editingSectionId ? 'Failed to update section' : 'Failed to add section');
    }
  };

  const handleDeleteSection = async (id) => {
    if (!window.confirm('Delete this section?')) return;
    try {
      await api.delete(`/profiles/me/sections/${id}`);
      setSections(sections.filter((s) => s._id !== id));
      toast.success('Section deleted');
      fetchProfileData();
    } catch (err) {
      toast.error('Failed to delete section');
    }
  };

  const handleMoveSection = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sections.length) return;

    const reordered = [...sections];
    const temp = reordered[index];
    reordered[index] = reordered[targetIndex];
    reordered[targetIndex] = temp;

    setSections(reordered);
    const sectionOrders = reordered.map((s, idx) => ({ id: s._id, order: idx }));
    try {
      await api.put('/profiles/me/sections/reorder', { sectionOrders });
    } catch (err) {
      fetchProfileData();
    }
  };

  const handleReelFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (!isVideo && !isImage) {
      toast.error('Please select a valid MP4/MOV/WebM video or image file');
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      toast.error('File size cannot exceed 100MB');
      return;
    }

    // Generate local preview immediately for great instant feedback
    const localBlob = URL.createObjectURL(file);
    setReelFilePreviewUrl(localBlob);

    // If video, read duration dynamically
    if (isVideo) {
      const tempVideo = document.createElement('video');
      tempVideo.preload = 'metadata';
      tempVideo.onloadedmetadata = () => {
        window.URL.revokeObjectURL(tempVideo.src);
        if (tempVideo.duration && !isNaN(tempVideo.duration)) {
          const dur = Math.min(60, Math.max(1, Math.round(tempVideo.duration)));
          setReelForm((prev) => ({ ...prev, durationSeconds: dur, mediaType: 'video' }));
        }
      };
      tempVideo.src = URL.createObjectURL(file);
    } else {
      setReelForm((prev) => ({ ...prev, mediaType: 'image' }));
    }

    setUploadingReelFile(true);
    setReelUploadProgress(0);
    setUploadedReelFileName(file.name);

    try {
      toast.info('Uploading directly to Cloudinary CDN...');
      const result = await uploadToCloudinary(file, (percent) => {
        setReelUploadProgress(percent);
      }, 'reels');

      setReelForm((prev) => ({
        ...prev,
        videoUrl: result.url,
        thumbnailUrl: result.thumbnailUrl,
        mediaType: result.mediaType,
        durationSeconds: result.duration || prev.durationSeconds || 15,
      }));

      toast.success('⚡ Media uploaded and saved directly to Cloudinary CDN!');
    } catch (err) {
      console.error('Cloudinary upload error:', err);
      toast.error(err.message || 'Failed to upload to Cloudinary');
    } finally {
      setUploadingReelFile(false);
    }
  };

  const handleCreateReel = async (e) => {
    e.preventDefault();
    if (!reelForm.videoUrl) {
      toast.error('Please upload a video or provide a media URL');
      return;
    }
    try {
      const res = await api.post('/reels', {
        videoUrl: reelForm.videoUrl,
        thumbnailUrl: reelForm.thumbnailUrl,
        mediaType: reelForm.mediaType || 'video',
        caption: reelForm.caption,
        durationSeconds: reelForm.durationSeconds,
        visibility: reelForm.visibility,
      });

      if (res.data?.success) {
        toast.success('Reel published successfully!');
        setReelModal(false);
        setReelForm({ videoUrl: '', thumbnailUrl: '', mediaType: 'video', caption: '', durationSeconds: 15, visibility: 'public' });
        // Refresh my reels
        const reelsRes = await api.get('/reels/my-reels');
        if (reelsRes.data?.success) {
          setMyReels(reelsRes.data.data.reels || []);
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post reel');
    }
  };

  const handleUpdateReelVisibility = async (reelId, visibility) => {
    try {
      const res = await api.put(`/reels/${reelId}/visibility`, { visibility });
      if (res.data?.success) {
        setMyReels((prev) =>
          prev.map((r) => (r._id === reelId ? { ...r, visibility } : r))
        );
        toast.success(`Reel visibility updated to ${visibility}`);
      }
    } catch (err) {
      toast.error('Failed to update reel visibility');
    }
  };

  const handleOpenEditReel = (reel) => {
    setEditingReel(reel);
    setEditReelForm({
      caption: reel.caption || '',
      visibility: reel.visibility || 'public',
      thumbnailUrl: reel.thumbnailUrl || '',
    });
    setEditReelModal(true);
  };

  const handleSaveEditReel = async (e) => {
    e.preventDefault();
    if (!editingReel) return;
    try {
      const res = await api.put(`/reels/${editingReel._id}`, editReelForm);
      if (res.data?.success) {
        setMyReels((prev) =>
          prev.map((r) => (r._id === editingReel._id ? { ...r, ...editReelForm } : r))
        );
        toast.success('Reel updated successfully!');
        setEditReelModal(false);
        setEditingReel(null);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update reel');
    }
  };

  const handleDeleteReel = async (reelId) => {
    if (!window.confirm('Delete this reel permanently?')) return;
    try {
      const res = await api.delete(`/reels/${reelId}`);
      if (res.data?.success) {
        setMyReels((prev) => prev.filter((r) => r._id !== reelId));
        toast.success('Reel deleted successfully');
      }
    } catch (err) {
      toast.error('Failed to delete reel');
    }
  };

  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      const res = await api.delete('/profiles/me/account');
      if (res.data?.success) {
        toast.success('Account deactivated and data deleted');
        if (logout) logout();
        window.location.href = '/login';
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to deactivate account');
    } finally {
      setDeletingAccount(false);
      setConfirmingDeactivate(false);
      setDeactivateChecked(false);
    }
  };

  // AI Helpers
  const handleGenerateAiBio = async () => {
    setAiBioLoading(true);
    try {
      const res = await api.post('/ai/generate-bio', {
        profession: formData.profileType || 'Creator',
        tone: aiBioTone,
        keywords: aiBioKeywords.split(',').map((s) => s.trim()).filter(Boolean),
        currentBio: formData.bio,
      });

      if (res.data?.success) {
        setAiBioSuggestions(res.data.data.suggestions || []);
        toast.success('AI Bios generated!');
      }
    } catch (err) {
      toast.error('Failed to generate AI bio suggestions');
    } finally {
      setAiBioLoading(false);
    }
  };

  const handleGenerateAiCaption = async () => {
    setAiCaptionLoading(true);
    try {
      const res = await api.post('/ai/generate-caption', {
        topic: aiCaptionTopic || `${formData.name || 'Creator'} showcase`,
        tone: aiCaptionTone,
      });

      if (res.data?.success) {
        setAiCaptionSuggestions(res.data.data.suggestions || []);
        toast.success('AI Captions generated!');
      }
    } catch (err) {
      toast.error('Failed to generate AI captions');
    } finally {
      setAiCaptionLoading(false);
    }
  };

  const profileUrl = `${window.location.origin}/p/${profile?.username || ''}`;

  const copyProfileLink = () => {
    navigator.clipboard.writeText(profileUrl);
    setCopiedLink(true);
    toast.success('Profile URL copied!');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      {showWelcomeBanner && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/20 via-teal-500/10 to-slate-900 border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
              Free Lifetime Website Live • ₹0/year Forever
            </p>
            <h2 className="text-base sm:text-lg font-black text-white">
              Welcome! Your starter website is live at {profileUrl}
            </h2>
            <p className="text-xs text-slate-300">
              Share your link or print your counter QR right away, or customize the 5 essentials below anytime.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={copyProfileLink}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs"
            >
              {copiedLink ? 'Copied!' : 'Copy Website Link'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowWelcomeBanner(false);
                setSearchParams({});
              }}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
              aria-label="Dismiss welcome banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header Banner */}
      <div className="glass-panel p-4 sm:p-8 rounded-2xl sm:rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6 border border-slate-800">
        <div className="flex items-center space-x-4 sm:space-x-5">
          <div className="relative group shrink-0">
            <img
              src={
                profile?.photoUrl ||
                'https://ui-avatars.com/api/?name=User&background=1e293b&color=94a3b8&size=256'
              }
              alt="Profile"
              className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-emerald-500/30"
            />
            <label className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity" title="Upload Photo to Cloudinary">
              <Camera className="w-5 h-5 text-white" />
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
            <label className="sm:hidden absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow cursor-pointer">
              <Camera className="w-3.5 h-3.5" />
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg sm:text-2xl font-bold text-white">{profile?.name || 'Creator'}</h1>
              <span
                className={`text-[10px] sm:text-[11px] px-2 sm:px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                  profile?.status === 'published'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                }`}
              >
                {profile?.status || 'Draft'}
              </span>
            </div>
            <div className="flex items-center space-x-2 mt-1.5 flex-wrap gap-y-1">
              <label className="inline-flex items-center space-x-1.5 text-[11px] font-bold text-emerald-400 hover:text-emerald-300 cursor-pointer bg-emerald-500/10 hover:bg-emerald-500/20 px-2.5 py-1 rounded-lg border border-emerald-500/20 transition-colors">
                <Camera className="w-3 h-3" />
                <span>Choose DP from Gallery</span>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-1">@{profile?.username}</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 w-full md:w-auto">
          <button
            onClick={copyProfileLink}
            className="px-3 sm:px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-xs font-semibold text-slate-200 flex items-center justify-center space-x-1.5 transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
          </button>

          <a
            href={profileUrl}
            target="_blank"
            rel="noreferrer"
            className="px-3 sm:px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-xs font-semibold text-slate-200 flex items-center justify-center space-x-1.5 transition-colors text-center"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Profile</span>
          </a>

          <button
            onClick={handlePublishToggle}
            className={`col-span-2 sm:col-span-1 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center ${
              profile?.status === 'published'
                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-emerald-500/20'
            }`}
          >
            {profile?.status === 'published' ? 'Unpublish' : 'Publish Profile'}
          </button>
        </div>
      </div>

      {/* Completion Gauge Strip */}
      <div className="glass-card p-4 sm:p-5 rounded-2xl border-slate-800/80">
        <div className="flex items-center justify-between text-xs font-semibold mb-2">
          <span className="text-slate-300 flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Profile Strength & Completion</span>
          </span>
          <span className="font-mono text-emerald-400 font-bold">
            {profile?.completionPercentage || 0}%
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
            style={{ width: `${profile?.completionPercentage || 0}%` }}
          />
        </div>
      </div>

      {/* Coins Wallet & Refer & Earn Strip */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/12 via-slate-900 to-emerald-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold text-white">
                🪙 {user?.coins ?? 25} Current
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                {user?.totalCoinsSpent ?? 0} Spent
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {Math.floor((user?.coins ?? 25) / 25)} Boosts Ready
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Boost any post for 25 coins • Track boosted posts &amp; referral code{' '}
              <span className="font-mono font-bold text-amber-300">{user?.referralCode || '...'}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openWallet}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center space-x-1.5 shadow-lg shadow-amber-500/20 transition-all shrink-0"
        >
          <Gift className="w-4 h-4" />
          <span>Coins &amp; Boosted Posts</span>
        </button>
      </div>

      {/* MODULAR DASHBOARD STUDIO TABS */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 lg:gap-4 border-b border-slate-800 pb-3 sm:pb-4">
        <div className="flex items-center space-x-1.5 sm:space-x-2 overflow-x-auto pb-1 lg:pb-0 scrollbar-none scroll-smooth min-w-0">
          {/* Tab 0: Essentials Mode (Default) */}
          <button
            type="button"
            onClick={() => setActiveStudioTab('essentials')}
            className={`px-3 sm:px-3.5 py-2 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition-all whitespace-nowrap shrink-0 ${
              activeStudioTab === 'essentials'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-300 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Essentials</span>
          </button>

          {/* Tab 1: All Business Fields */}
          <button
            type="button"
            onClick={() => setActiveStudioTab('profile')}
            className={`px-3 sm:px-3.5 py-2 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition-all whitespace-nowrap shrink-0 ${
              activeStudioTab === 'profile'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>All Fields</span>
          </button>

          {/* Tab 2: Section Builder */}
          <button
            type="button"
            onClick={() => setActiveStudioTab('sections')}
            className={`px-3 sm:px-3.5 py-2 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition-all whitespace-nowrap shrink-0 ${
              activeStudioTab === 'sections'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Sections ({sections.length})</span>
          </button>

          {/* Tab 3: Reels Studio */}
          <button
            type="button"
            onClick={() => setActiveStudioTab('reels')}
            className={`px-3 sm:px-3.5 py-2 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition-all whitespace-nowrap shrink-0 ${
              activeStudioTab === 'reels'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Reels ({myReels.length})</span>
          </button>

          {/* Tab 4: Settings & Privacy Hub */}
          <button
            type="button"
            onClick={() => setActiveStudioTab('privacy')}
            className={`px-3 sm:px-3.5 py-2 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition-all whitespace-nowrap shrink-0 ${
              activeStudioTab === 'privacy'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Settings & Privacy</span>
          </button>

          {/* Tab 5: Leads / Inquiries */}
          <button
            type="button"
            onClick={() => setActiveStudioTab('inquiries')}
            className={`px-3 sm:px-3.5 py-2 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition-all whitespace-nowrap shrink-0 relative ${
              activeStudioTab === 'inquiries'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>Leads</span>
            {unreadInquiries > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white font-black animate-pulse">
                {unreadInquiries}
              </span>
            )}
          </button>

          {/* Tab 6: Analytics */}
          <button
            type="button"
            onClick={() => setActiveStudioTab('analytics')}
            className={`px-3 sm:px-3.5 py-2 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition-all whitespace-nowrap shrink-0 ${
              activeStudioTab === 'analytics'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Analytics</span>
          </button>
        </div>

        {/* Mobile Preview Trigger Button (visible on screens < xl) */}
        <button
          type="button"
          onClick={() => setMobilePreviewOpen(true)}
          className="xl:hidden inline-flex items-center justify-center space-x-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-emerald-400 text-xs font-bold hover:bg-slate-800 transition-colors shadow shrink-0 w-full lg:w-auto"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Live Mobile Preview</span>
        </button>
      </div>

      {/* Main Studio Dual-Pane Layout */}
      <div className="xl:grid xl:grid-cols-12 xl:gap-8 items-start">
        {/* Left Column: Active Modular Tab Content */}
        <div className="xl:col-span-7 space-y-6">
          {/* TAB 0: Essentials Mode */}
          {activeStudioTab === 'essentials' && (
            <StudioEssentialsPanel
              formData={formData}
              setFormData={setFormData}
              profile={profile}
              sections={sections}
              myReels={myReels}
              saving={saving}
              onSaveProfile={handleProfileSubmit}
              onPhotoUpload={handlePhotoUpload}
              onCoverUpload={handleCoverUpload}
              uploadingCover={uploadingCover}
              onSmartFillBio={async () => {
                try {
                  const res = await api.post('/ai/generate-domain-content', {
                    category: formData.category === 'Custom Category' ? (formData.customCategory || 'Custom Business') : formData.category,
                    subCategory: formData.subCategory,
                    name: formData.businessName || formData.name || 'Our Business',
                    city: formData.city,
                  });
                  if (res.data?.success && res.data.data) {
                    setFormData((prev) => ({
                      ...prev,
                      tagline: prev.tagline || res.data.data.tagline,
                      bio: res.data.data.bio || prev.bio,
                    }));
                    toast.success('Bio written! Tap Save Website to publish.');
                  }
                } catch {
                  toast.error('Could not auto-write bio right now');
                }
              }}
              onOpenAddSection={openAddSectionModal}
              onOpenEditSection={openEditSectionModal}
              onOpenAddReel={() => {
                setReelForm({
                  videoUrl: '',
                  thumbnailUrl: '',
                  mediaType: 'video',
                  caption: '',
                  durationSeconds: 15,
                  visibility: 'public',
                });
                setReelUploadProgress(0);
                setUploadedReelFileName('');
                setReelFilePreviewUrl('');
                setReelUploadSource('gallery');
                setReelModal(true);
              }}
              onBoostReel={(reel) => setBoostModalReel(reel)}
              onOpenPowerTab={(tab) => setActiveStudioTab(tab)}
            />
          )}

          {/* TAB 1: Profile & Bio Studio */}
          {activeStudioTab === 'profile' && (
            <div className="space-y-6">
              <form onSubmit={handleProfileSubmit} className="glass-card p-6 sm:p-8 rounded-2xl space-y-5 border-slate-800">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h2 className="text-base font-bold text-white flex items-center space-x-2">
                    <User className="w-4 h-4 text-emerald-400" />
                    <span>Identity & Bio Details</span>
                  </h2>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-all disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800">
                  <div className="flex items-center space-x-3 min-w-0">
                    <img
                      src={
                        profile?.photoUrl ||
                        'https://ui-avatars.com/api/?name=User&background=1e293b&color=94a3b8&size=256'
                      }
                      alt="Profile DP"
                      className="w-12 h-12 rounded-xl object-cover ring-2 ring-emerald-500/30 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white">Profile Picture (DP)</p>
                      <p className="text-[11px] text-slate-400 truncate">Upload directly from your device gallery</p>
                    </div>
                  </div>
                  <label className="shrink-0 inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold cursor-pointer transition-colors">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Choose from Gallery</span>
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Display Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Username (Vanity Slug)</label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 font-mono"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Role / Profession</label>
                    <select
                      value={formData.profileType}
                      onChange={(e) => setFormData({ ...formData, profileType: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Personal">Personal</option>
                      <option value="Student">Student</option>
                      <option value="Sportsperson">Sportsperson</option>
                      <option value="Teacher">Teacher</option>
                      <option value="Professional">Professional</option>
                      <option value="Freelancer">Freelancer</option>
                      <option value="ServiceProvider">Service Provider</option>
                      <option value="SmallBusiness">Small Business</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">City / Location</label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="e.g. Mumbai, India"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  {/* Universal Business Category */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Business & Industry Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-emerald-500/40 text-emerald-300 font-semibold text-xs focus:outline-none focus:border-emerald-400"
                    >
                      <option value="Real Estate">🏢 Real Estate & Property</option>
                      <option value="Jobs & Employment">💼 Jobs & Recruitment</option>
                      <option value="IT & Software">💻 IT & Software / Freelancer</option>
                      <option value="Finance & Accounting">📊 Finance, CA & Accounting</option>
                      <option value="Salon & Beauty">💇 Salon, Spa & Beauty Lounge</option>
                      <option value="Fitness & Health">🏋️ Gym, Fitness & Personal Trainer</option>
                      <option value="Doctor & Clinic">🩺 Doctor, Clinic & Healthcare</option>
                      <option value="Restaurant & Food">🍕 Restaurant, Cafe & Bakery</option>
                      <option value="Professional Services">⚖️ Lawyer, CA & Consultant</option>
                      <option value="Education & Coaching">🎓 Teacher & Coaching Academy</option>
                      <option value="Retail & Commerce">🛍️ Retail Store & Boutique</option>
                      <option value="Content Creator & Artist">🎨 Content Creator & Digital Artist</option>
                      <option value="Custom Category">✨ Custom Category</option>
                      <option value="Other Business">🏢 Other Business / Enterprise</option>
                    </select>
                  </div>

                  {/* Sub-Category / Specialization Title */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Sub-Category / Specialization
                    </label>
                    <input
                      type="text"
                      value={formData.subCategory}
                      onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                      placeholder={
                        formData.category === 'Salon & Beauty'
                          ? 'e.g. Bridal Hair & Spa Lounge'
                          : formData.category === 'IT & Software'
                          ? 'e.g. Cloud Solutions & Full Stack Engineer'
                          : formData.category === 'Finance & Accounting'
                          ? 'e.g. Chartered Accountant & Tax Advisor'
                          : formData.category === 'Doctor & Clinic'
                          ? 'e.g. Consultant Dermatologist'
                          : 'e.g. Main specialty or service'
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {formData.category === 'Custom Category' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Custom Category Name
                    </label>
                    <input
                      type="text"
                      value={formData.customCategory || ''}
                      onChange={(e) => setFormData({ ...formData, customCategory: e.target.value })}
                      placeholder="e.g. Event Management, Interior Design, Astrology..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-emerald-500/40 text-white text-xs focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                )}

                {/* Domain-Specific Fields & Custom Profile Fields */}
                {(() => {
                  const domainCfg = getDomainConfig(formData.category);
                  return (
                    <div className="p-4 rounded-2xl bg-slate-900/60 border border-emerald-500/20 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                        <div>
                          <span className="text-xs font-bold text-emerald-300 flex items-center space-x-1.5">
                            <span>{domainCfg.icon}</span>
                            <span>{formData.category === 'Custom Category' ? (formData.customCategory || 'Custom') : formData.category} — Domain Details</span>
                          </span>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            Fields tailored for your industry. Shown on your website&apos;s Hero &amp; About Us section.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const res = await api.post('/ai/generate-domain-content', {
                                category: formData.category === 'Custom Category' ? (formData.customCategory || 'Custom Business') : formData.category,
                                subCategory: formData.subCategory,
                                name: formData.businessName || formData.name || 'Our Business',
                                city: formData.city,
                              });
                              if (res.data?.success && res.data.data) {
                                setFormData((prev) => ({
                                  ...prev,
                                  tagline: prev.tagline || res.data.data.tagline,
                                  bio: res.data.data.bio || prev.bio,
                                }));
                                setSuccessMsg(`Smart ${formData.category} bio & tagline filled!`);
                              }
                            } catch {
                              // Ignore transient errors
                            }
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold flex items-center space-x-1 transition-all"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Smart Fill Bio &amp; Tagline</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {domainCfg.fields.map((field) => (
                          <div key={field.key}>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1">
                              {field.icon} {field.label}
                            </label>
                            <input
                              type="text"
                              value={formData.domainFields?.[field.key] || ''}
                              onChange={(e) =>
                                setFormData((prev) => ({
                                  ...prev,
                                  domainFields: {
                                    ...(prev.domainFields || {}),
                                    [field.key]: e.target.value,
                                  },
                                }))
                              }
                              placeholder={field.placeholder}
                              className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-emerald-500/60"
                            />
                          </div>
                        ))}
                      </div>

                      {/* Custom User-Defined Fields */}
                      <div className="pt-2 border-t border-slate-800/80 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-300">
                            Custom Profile Fields (Add your own)
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                customFields: [
                                  ...(prev.customFields || []),
                                  { icon: '✨', label: '', value: '' },
                                ],
                              }))
                            }
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 text-[11px] font-bold flex items-center space-x-1"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Add Custom Field</span>
                          </button>
                        </div>

                        {(formData.customFields || []).length > 0 && (
                          <div className="space-y-2">
                            {(formData.customFields || []).map((cf, cfIdx) => (
                              <div key={cfIdx} className="grid grid-cols-12 gap-2 items-center">
                                <input
                                  type="text"
                                  value={cf.icon || ''}
                                  onChange={(e) => {
                                    const next = [...(formData.customFields || [])];
                                    next[cfIdx] = { ...next[cfIdx], icon: e.target.value };
                                    setFormData({ ...formData, customFields: next });
                                  }}
                                  placeholder="✨"
                                  maxLength={4}
                                  className="col-span-2 sm:col-span-1 px-2 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs text-center"
                                />
                                <input
                                  type="text"
                                  value={cf.label || ''}
                                  onChange={(e) => {
                                    const next = [...(formData.customFields || [])];
                                    next[cfIdx] = { ...next[cfIdx], label: e.target.value };
                                    setFormData({ ...formData, customFields: next });
                                  }}
                                  placeholder="Field Name (e.g. Warranty)"
                                  className="col-span-4 sm:col-span-4 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                                />
                                <input
                                  type="text"
                                  value={cf.value || ''}
                                  onChange={(e) => {
                                    const next = [...(formData.customFields || [])];
                                    next[cfIdx] = { ...next[cfIdx], value: e.target.value };
                                    setFormData({ ...formData, customFields: next });
                                  }}
                                  placeholder="Value (e.g. 2 Years Free Support)"
                                  className="col-span-5 sm:col-span-6 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = (formData.customFields || []).filter((_, i) => i !== cfIdx);
                                    setFormData({ ...formData, customFields: next });
                                  }}
                                  className="col-span-1 p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 flex items-center justify-center"
                                  title="Remove field"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Business Storefront & Location Details Strip */}
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3.5">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
                      <span>🏪</span>
                      <span>Storefront, Timings & Quick Contact</span>
                    </span>
                    <span className="text-[10px] text-slate-500">Visible on public profile & QR stand</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        🏢 Business / Brand Name
                      </label>
                      <input
                        type="text"
                        value={formData.businessName || ''}
                        onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                        placeholder="e.g. Studio / Brand Name"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        🌐 Website Hero Headline
                      </label>
                      <input
                        type="text"
                        value={formData.heroHeadline || ''}
                        onChange={(e) => setFormData({ ...formData, heroHeadline: e.target.value })}
                        placeholder="e.g. A Healthier Smile Starts With Expert Care"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        ✨ Website Tagline / Subtitle
                      </label>
                      <input
                        type="text"
                        value={formData.tagline || ''}
                        onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                        placeholder="e.g. Modern, patient-focused care in Pune"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-[11px] font-medium text-slate-400">
                          🖼️ Website Cover Photo
                        </label>
                        <label className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold cursor-pointer transition-colors">
                          <UploadCloud className="w-3 h-3" />
                          <span>{uploadingCover ? 'Uploading...' : 'Choose Cover from Gallery'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCoverUpload}
                            disabled={uploadingCover}
                            className="hidden"
                          />
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        {formData.coverPhotoUrl && (
                          <img
                            src={formData.coverPhotoUrl}
                            alt="Cover preview"
                            className="w-16 h-9 rounded-lg object-cover border border-slate-700 shrink-0"
                          />
                        )}
                        <input
                          type="text"
                          value={formData.coverPhotoUrl || ''}
                          onChange={(e) => setFormData({ ...formData, coverPhotoUrl: e.target.value })}
                          placeholder="Choose from gallery or paste image URL (https://...)"
                          className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        ⏰ Working Hours / Timings
                      </label>
                      <input
                        type="text"
                        value={formData.timing}
                        onChange={(e) => setFormData({ ...formData, timing: e.target.value })}
                        placeholder="e.g. Mon - Sat: 10:00 AM - 8:30 PM"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        💬 WhatsApp Business Direct Chat
                      </label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={formData.whatsappNumber}
                        onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                        placeholder="10-digit number (e.g. 9876543210)"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        📍 Store / Office Physical Address
                      </label>
                      <input
                        type="text"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="e.g. Linking Road, Bandra West, Mumbai"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        📅 Direct Booking / Appointment URL
                      </label>
                      <input
                        type="url"
                        value={formData.bookingUrl}
                        onChange={(e) => setFormData({ ...formData, bookingUrl: e.target.value })}
                        placeholder="e.g. https://calendly.com/... or Google Form"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        ⚡ UPI Payment ID
                      </label>
                      <input
                        type="text"
                        value={formData.upiId || ''}
                        onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                        placeholder="e.g. name@okhdfcbank"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        🛡️ GST / Registration No.
                      </label>
                      <input
                        type="text"
                        value={formData.gstNumber || ''}
                        onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })}
                        placeholder="e.g. 27AAAAA0000A1Z5"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                  </div>

                  {/* 4 Website Highlights (2x2 Cards) */}
                  <div className="pt-2 border-t border-slate-800/80 space-y-2">
                    <label className="block text-[11px] font-semibold text-slate-300">
                      ✨ 4 Website Highlights (Shown on Website View)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(formData.highlights || []).slice(0, 4).map((hl, hIdx) => (
                        <div key={hIdx} className="flex gap-1.5">
                          <input
                            type="text"
                            value={hl.title || ''}
                            onChange={(e) => {
                              const next = [...(formData.highlights || [])];
                              next[hIdx] = { ...next[hIdx], title: e.target.value };
                              setFormData({ ...formData, highlights: next });
                            }}
                            placeholder={`Highlight ${hIdx + 1} Title`}
                            className="w-1/2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                          />
                          <input
                            type="text"
                            value={hl.subtitle || ''}
                            onChange={(e) => {
                              const next = [...(formData.highlights || [])];
                              next[hIdx] = { ...next[hIdx], subtitle: e.target.value };
                              setFormData({ ...formData, highlights: next });
                            }}
                            placeholder="Subtitle"
                            className="w-1/2 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Website Gallery Image URLs */}
                  <div className="pt-2 border-t border-slate-800/80 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-[11px] font-semibold text-slate-300">
                        🖼️ Website Gallery Photos ({(formData.galleryImages || []).length})
                      </label>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold hover:bg-emerald-500/25 cursor-pointer">
                          <UploadCloud className="w-3 h-3" />
                          <span>{uploadingGallery ? 'Uploading...' : '+ Upload from Gallery'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleGalleryFilesUpload}
                            disabled={uploadingGallery}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              galleryImages: [...(prev.galleryImages || []), { url: '', caption: '' }],
                            }))
                          }
                          className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-bold hover:text-white"
                        >
                          + Add URL
                        </button>
                      </div>
                    </div>
                    {(formData.galleryImages || []).map((g, gIdx) => (
                      <div key={gIdx} className="flex gap-2 items-center">
                        {g.url && (
                          <img
                            src={g.url}
                            alt={g.caption || `Gallery ${gIdx + 1}`}
                            className="w-9 h-9 rounded-lg object-cover border border-slate-700 shrink-0"
                          />
                        )}
                        <input
                          type="url"
                          value={g.url || ''}
                          onChange={(e) => {
                            const next = [...(formData.galleryImages || [])];
                            next[gIdx] = { ...next[gIdx], url: e.target.value };
                            setFormData({ ...formData, galleryImages: next });
                          }}
                          placeholder="Image URL (https://...)"
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                        />
                        <input
                          type="text"
                          value={g.caption || ''}
                          onChange={(e) => {
                            const next = [...(formData.galleryImages || [])];
                            next[gIdx] = { ...next[gIdx], caption: e.target.value };
                            setFormData({ ...formData, galleryImages: next });
                          }}
                          placeholder="Caption"
                          className="w-1/3 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-white text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              galleryImages: (prev.galleryImages || []).filter((_, i) => i !== gIdx),
                            }))
                          }
                          className="px-2 py-1.5 rounded-lg bg-rose-500/15 text-rose-400 text-xs font-bold"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>

                </div>


                {/* Social Media & Portfolio Links Section */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                    <span className="text-xs font-bold text-white flex items-center space-x-1.5">
                      <span>🔗</span>
                      <span>Social Media & Portfolio Links</span>
                    </span>
                    <span className="text-[10px] text-slate-500">Displayed on your public profile</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        💼 LinkedIn Profile URL
                      </label>
                      <input
                        type="url"
                        value={formData.linkedin}
                        onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                        placeholder="https://linkedin.com/in/username"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        💻 GitHub Profile URL
                      </label>
                      <input
                        type="url"
                        value={formData.github}
                        onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                        placeholder="https://github.com/username"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        📸 Instagram Profile URL
                      </label>
                      <input
                        type="url"
                        value={formData.instagram}
                        onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                        placeholder="https://instagram.com/username"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        🎥 YouTube Channel URL
                      </label>
                      <input
                        type="url"
                        value={formData.youtube}
                        onChange={(e) => setFormData({ ...formData, youtube: e.target.value })}
                        placeholder="https://youtube.com/@channel"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        🐦 X / Twitter URL
                      </label>
                      <input
                        type="url"
                        value={formData.twitter}
                        onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                        placeholder="https://x.com/username"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">
                        🌐 Personal Website / Portfolio
                      </label>
                      <input
                        type="url"
                        value={formData.website}
                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                        placeholder="https://yourbrand.com"
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Bio Section with Prominent AI Helper */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-400">Bio / Summary</label>
                    <button
                      type="button"
                      onClick={() => setAiBioModal(true)}
                      className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 text-[11px] font-bold transition-all shadow-sm"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>✨ AI Bio Helper</span>
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="Short punchy intro about your expertise, craft, or business..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 leading-relaxed"
                  />
                </div>
              </form>

              {/* Aesthetic Visual Theme Picker */}
              <div className="glass-card p-6 rounded-2xl space-y-4 border-slate-800">
                <div className="flex items-center space-x-2 text-fuchsia-400 border-b border-slate-800 pb-2">
                  <Palette className="w-4 h-4" />
                  <h3 className="text-sm font-bold text-white">Visual Aesthetic Themes</h3>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
                  {[
                    { id: 'default', label: 'Dark Slate', desc: 'Emerald Neon', colors: 'from-slate-900 to-emerald-950' },
                    { id: 'clean-light', label: 'Clean Light', desc: 'Crisp White', colors: 'from-slate-100 to-emerald-200' },
                    { id: 'dark-neon', label: 'Dark Neon', desc: 'Fuchsia Glow', colors: 'from-purple-950 to-fuchsia-950' },
                    { id: 'minimalist-luxe', label: 'Luxe Gold', desc: 'Amber Accent', colors: 'from-zinc-950 to-amber-950' },
                    { id: 'cyberpunk-emerald', label: 'Cyberpunk', desc: 'Cyan / Teal', colors: 'from-teal-950 to-cyan-950' },
                    { id: 'sunset-gradient', label: 'Sunset', desc: 'Rose Crimson', colors: 'from-rose-950 to-orange-950' },
                  ].map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => handleThemeChange(th.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between h-20 ${
                        formData.theme === th.id
                          ? 'border-emerald-400 ring-2 ring-emerald-500/30 bg-white/10 shadow-md'
                          : 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                      }`}
                    >
                      <div className={`w-full h-6 rounded-lg bg-gradient-to-r ${th.colors} mb-1.5`} />
                      <div>
                        <span className="block text-[11px] font-bold text-white">{th.label}</span>
                        <span className="block text-[9px] text-slate-400">{th.desc}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Section Builder */}
          {activeStudioTab === 'sections' && (
            <div className="glass-card p-6 sm:p-8 rounded-2xl space-y-5 border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center space-x-2">
                    <Layers className="w-4 h-4 text-emerald-400" />
                    <span>Modular Profile Sections</span>
                  </h2>
                  <p className="text-xs text-slate-400">Add customizable sections displayed on your public identity page</p>
                </div>
                <button
                  type="button"
                  onClick={openAddSectionModal}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 text-xs font-bold flex items-center space-x-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Section</span>
                </button>
              </div>

              {sections.length === 0 ? (
                <div className="text-center py-12 px-4 rounded-2xl bg-slate-900/40 border border-dashed border-slate-800 space-y-2">
                  <Layers className="w-8 h-8 text-slate-500 mx-auto mb-1" />
                  <p className="text-xs font-bold text-slate-300">No Custom Sections Yet</p>
                  <p className="text-[11px] text-slate-500">
                    Add Skills & Stacks, Work Experience, Education, or Services to stand out!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sections.map((sec, idx) => {
                    const secImages = Array.isArray(sec.content?.images) && sec.content.images.length > 0
                      ? sec.content.images
                      : sec.content?.imageUrl
                      ? [sec.content.imageUrl]
                      : [];
                    return (
                    <div
                      key={sec._id}
                      className="flex items-center justify-between gap-3 p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {secImages.length > 0 && (
                          <img
                            src={secImages[0]}
                            alt={sec.title}
                            className="w-11 h-11 rounded-lg object-cover border border-slate-700 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center space-x-2">
                            <span className="text-xs font-bold text-white truncate">{sec.title}</span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 uppercase font-mono shrink-0">
                              {sec.type}
                            </span>
                            {secImages.length > 0 && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-semibold shrink-0">
                                {secImages.length} img
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                            {sec.content?.text || (sec.content?.items && Array.isArray(sec.content.items) && sec.content.items.map(it => typeof it === 'string' ? it : (it?.title || it?.role || it?.name || 'Item')).join(', ')) || 'Custom content'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditSectionModal(sec)}
                          className="p-1.5 rounded hover:bg-slate-800 text-emerald-400 transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveSection(idx, -1)}
                          disabled={idx === 0}
                          className="p-1.5 rounded hover:bg-slate-800 text-slate-400 disabled:opacity-30"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveSection(idx, 1)}
                          disabled={idx === sections.length - 1}
                          className="p-1.5 rounded hover:bg-slate-800 text-slate-400 disabled:opacity-30"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSection(sec._id)}
                          className="p-1.5 rounded hover:bg-rose-500/10 text-rose-400 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Reels Studio */}
          {activeStudioTab === 'reels' && (
            <div className="glass-card p-6 sm:p-8 rounded-2xl space-y-6 border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center space-x-2">
                    <Video className="w-4 h-4 text-emerald-400" />
                    <span>My Reels Studio</span>
                  </h2>
                  <p className="text-xs text-slate-400">Manage short-form video showcases and visibility controls</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReelForm({
                      videoUrl: '',
                      thumbnailUrl: '',
                      mediaType: 'video',
                      caption: '',
                      durationSeconds: 15,
                      visibility: 'public',
                    });
                    setReelUploadProgress(0);
                    setUploadedReelFileName('');
                    setReelFilePreviewUrl('');
                    setReelUploadSource('gallery');
                    setReelModal(true);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-emerald-500/20 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Post Reel</span>
                </button>
              </div>

              {myReels.length === 0 ? (
                <div className="text-center py-12 px-4 rounded-2xl bg-slate-900/40 border border-dashed border-slate-800 space-y-2">
                  <Video className="w-8 h-8 text-slate-500 mx-auto mb-1" />
                  <p className="text-xs font-bold text-slate-300">No Reels Uploaded Yet</p>
                  <p className="text-[11px] text-slate-500">
                    Upload short clips (under 60s) showcasing your projects, speech, or portfolio!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {myReels.map((reel) => (
                    <div
                      key={reel._id}
                      className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between space-y-3"
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-16 h-24 rounded-xl overflow-hidden bg-black flex-shrink-0 relative">
                          <img
                            src={reel.thumbnailUrl || reel.videoUrl}
                            alt={reel.caption}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <Play className="w-4 h-4 text-white" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-white line-clamp-2">{reel.caption || 'Untitled Reel'}</p>
                          <div className="flex items-center space-x-3 text-[10px] text-slate-400 mt-2 font-mono">
                            <span>{reel.viewsCount || 0} views</span>
                            <span>•</span>
                            <span>{reel.likesCount || 0} likes</span>
                          </div>
                          <div className="flex items-center space-x-2 mt-1.5 flex-wrap gap-y-1">
                            <span className="text-[10px] font-bold text-slate-400 font-mono">
                              ⏱️ {reel.durationSeconds || 15}s
                            </span>
                            {reel.status === 'taken_down' && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-rose-500/15 text-rose-400 border border-rose-500/30">
                                Suspended
                              </span>
                            )}
                            {reel.status === 'flagged' && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                Under Review
                              </span>
                            )}
                            {reel.status === 'active' && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                Active
                              </span>
                            )}
                            {reel.isBoosted && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide bg-amber-500/15 text-amber-300 border border-amber-500/35">
                                🚀 Boosted{(reel.boostCount || 0) > 1 ? ` ×${reel.boostCount}` : ''}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Granular Visibility, Boost & Delete controls */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                        <div className="flex items-center space-x-1.5">
                          <label className="text-[10px] text-slate-400 font-semibold">Visibility:</label>
                          <select
                            value={reel.visibility || 'public'}
                            onChange={(e) => handleUpdateReelVisibility(reel._id, e.target.value)}
                            className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-white text-[10px] font-bold"
                          >
                            <option value="public">Public (Feed & Profile)</option>
                            <option value="profile-only">Profile Only</option>
                            <option value="private">Private (Owner Only)</option>
                          </select>
                        </div>

                        <div className="flex items-center space-x-1">
                          <button
                            type="button"
                            onClick={() => setBoostModalReel(reel)}
                            className="px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 text-[10px] font-extrabold flex items-center space-x-1 transition-colors"
                            title="Boost Post (25 Coins)"
                          >
                            <Rocket className="w-3 h-3" />
                            <span>Boost</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditReel(reel)}
                            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
                            title="Edit Reel"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteReel(reel._id)}
                            className="p-1.5 rounded-lg hover:bg-rose-500/10 text-rose-400 transition-colors"
                            title="Delete Reel"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Settings & Privacy Hub */}
          {activeStudioTab === 'privacy' && (
            <div className="space-y-6">
              {/* Dedicated Sub-Tab Switcher separating Theme/Privacy from Account Deactivation */}
              <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setPrivacySubTab('preferences');
                    setConfirmingDeactivate(false);
                    setDeactivateChecked(false);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    privacySubTab === 'preferences'
                      ? 'bg-emerald-500 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  🎨 Theme &amp; Privacy
                </button>
                <button
                  type="button"
                  onClick={() => setPrivacySubTab('account')}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    privacySubTab === 'account'
                      ? 'bg-rose-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  🛡️ Account &amp; Deactivation
                </button>
              </div>

              {privacySubTab === 'preferences' ? (
                <>
                  {/* Coins Summary Card (Current & Spent) */}
                  <div className="glass-card p-6 sm:p-8 rounded-2xl space-y-4 border-amber-500/30">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <div className="flex items-center space-x-2 text-amber-400">
                        <Coins className="w-4 h-4" />
                        <h3 className="text-sm font-bold text-white">Coins Balance &amp; Boost Spend</h3>
                      </div>
                      <button
                        type="button"
                        onClick={openWallet}
                        className="text-xs font-bold text-amber-300 hover:underline"
                      >
                        View Boosted Posts →
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                        <p className="text-xs text-slate-400">Current Coins</p>
                        <p className="text-lg font-black text-amber-300 mt-0.5">{user?.coins ?? 25} 🪙</p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                        <p className="text-xs text-slate-400">Spent Coins</p>
                        <p className="text-lg font-black text-rose-300 mt-0.5">{user?.totalCoinsSpent ?? 0} 🪙</p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                        <p className="text-xs text-slate-400">Earned Coins</p>
                        <p className="text-lg font-black text-emerald-300 mt-0.5">{user?.totalCoinsEarned ?? 25} 🪙</p>
                      </div>
                    </div>
                  </div>

                  {/* Prominent Appearance & Display Theme Selector */}
                  <div className="glass-card p-6 sm:p-8 rounded-2xl space-y-4 border-slate-800">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <div className="flex items-center space-x-2 text-amber-400">
                        {isLight ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                        <h3 className="text-sm font-bold text-white">Appearance &amp; Display Theme</h3>
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                        {isLight ? '☀️ Light Active' : '🌙 Dark Active'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Switch between Dark Mode and crisp Light Mode across your ProfileGO studio and browsing pages.
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setThemeMode('dark')}
                        className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
                          !isLight
                            ? 'bg-emerald-500/10 border-emerald-500 text-white shadow-md shadow-emerald-500/10'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-bold flex items-center space-x-1.5">
                            <Moon className="w-4 h-4 text-emerald-400" />
                            <span>Dark Mode</span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {!isLight ? '✓ Currently active' : 'Click to switch'}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setThemeMode('light')}
                        className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
                          isLight
                            ? 'bg-amber-500/15 border-amber-500 text-white shadow-md shadow-amber-500/10'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-bold flex items-center space-x-1.5">
                            <Sun className="w-4 h-4 text-amber-400" />
                            <span>Light Mode</span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {isLight ? '✓ Currently active' : 'Click to switch'}
                          </p>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Phone Discovery & Privacy Settings */}
                  <div className="glass-card p-6 sm:p-8 rounded-2xl space-y-4 border-slate-800">
                    <div className="flex items-center space-x-2 text-emerald-400 border-b border-slate-800 pb-2">
                      <Shield className="w-4 h-4" />
                      <h3 className="text-sm font-bold text-white">Discovery & Search Privacy</h3>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      When enabled, visitors who already possess your exact mobile number can look up your minimal profile preview. Unlisted phone numbers never disclose registration status.
                    </p>

                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                      <div>
                        <span className="text-xs font-bold text-white">Allow Mobile Discovery</span>
                        <p className="text-[10px] text-slate-400 mt-0.5">Indexed via salted HMAC-SHA256 cryptographic hashes</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={allowDiscovery}
                        onChange={handleDiscoveryToggle}
                        className="rounded text-emerald-500 focus:ring-emerald-500/30"
                      />
                    </div>
                  </div>

                  {/* Contact Information Visibility Hub */}
                  <div className="glass-card p-6 sm:p-8 rounded-2xl space-y-4 border-slate-800">
                    <div className="flex items-center space-x-2 text-cyan-400 border-b border-slate-800 pb-2">
                      <Lock className="w-4 h-4" />
                      <h3 className="text-sm font-bold text-white">Contact Visibility Toggles</h3>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                        <div>
                          <p className="text-xs font-bold text-white">Show Mobile Number on Profile</p>
                          <p className="text-[10px] text-slate-400">Allows visitors to trigger direct phone calls</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={formData.showPhone}
                          onChange={(e) => setFormData({ ...formData, showPhone: e.target.checked })}
                          className="rounded text-emerald-500 focus:ring-emerald-500/30"
                        />
                      </div>

                      <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900 border border-slate-800">
                        <div>
                          <p className="text-xs font-bold text-white">Show Email Address</p>
                          <p className="text-[10px] text-slate-400">Renders mailto button on public card</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={formData.showEmail}
                          onChange={(e) => setFormData({ ...formData, showEmail: e.target.checked })}
                          className="rounded text-emerald-500 focus:ring-emerald-500/30"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleProfileSubmit}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white transition-colors"
                    >
                      Save Privacy Preferences
                    </button>
                  </div>
                </>
              ) : (
                /* Dedicated Account Deactivation Sub-Tab */
                <div className="space-y-4">
                  <div className="glass-card p-6 rounded-2xl border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-white">Prefer a temporary break?</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Signing out preserves your public profile, reels, and coin balance safely.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (logout) logout();
                        navigate('/login');
                      }}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white shrink-0"
                    >
                      Sign Out Safely
                    </button>
                  </div>

                  <div className="glass-card p-6 sm:p-8 rounded-2xl border-rose-900/40 bg-rose-950/10 space-y-4">
                    <div className="flex items-center space-x-2 text-rose-400">
                      <ShieldAlert className="w-5 h-5" />
                      <h3 className="text-base font-extrabold text-rose-300">Do you want to deactivate your account?</h3>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Deactivating your account will immediately unpublish your ProfileGO profile, remove all modular sections, and wipe published video reels. This cannot be undone.
                    </p>

                    <label className="flex items-start space-x-2.5 p-3.5 rounded-xl bg-slate-900 border border-rose-500/30 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={deactivateChecked}
                        onChange={(e) => {
                          setDeactivateChecked(e.target.checked);
                          if (!e.target.checked) setConfirmingDeactivate(false);
                        }}
                        className="mt-0.5 rounded text-rose-500 focus:ring-rose-500/30"
                      />
                      <span className="text-xs font-semibold text-white">
                        I understand my profile, sections, and reels will be permanently removed
                      </span>
                    </label>

                    {!confirmingDeactivate ? (
                      <button
                        type="button"
                        disabled={!deactivateChecked || deletingAccount}
                        onClick={() => setConfirmingDeactivate(true)}
                        className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs shadow-md transition-colors"
                      >
                        Deactivate &amp; Delete My Account…
                      </button>
                    ) : (
                      <div className="p-4 rounded-xl bg-slate-900 border border-rose-500/40 space-y-3">
                        <p className="text-xs font-bold text-rose-300">
                          Final confirmation: Permanently deactivate @{profile?.username || 'account'}?
                        </p>
                        <div className="flex items-center space-x-2">
                          <button
                            type="button"
                            onClick={() => setConfirmingDeactivate(false)}
                            disabled={deletingAccount}
                            className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs"
                          >
                            Keep Account
                          </button>
                          <button
                            type="button"
                            onClick={handleDeleteAccount}
                            disabled={deletingAccount}
                            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs keep-light-text"
                          >
                            {deletingAccount ? 'Deactivating...' : 'Yes, Deactivate Account'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: Leads & Inquiries */}
          {activeStudioTab === 'inquiries' && (
            <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center space-x-2">
                    <Inbox className="w-4 h-4 text-emerald-400" />
                    <span>Direct Inquiries Inbox</span>
                  </h2>
                  <p className="text-xs text-slate-400">Visitor messages and project leads submitted from your profile</p>
                </div>

                <div className="flex items-center space-x-2 flex-wrap gap-2">
                  <div className="flex items-center space-x-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs">
                    {[
                      { id: 'all', label: 'All', count: inquiries.filter((i) => i.status !== 'archived').length },
                      { id: 'unread', label: 'Unread', count: inquiries.filter((i) => i.status === 'unread').length },
                      { id: 'read', label: 'Read', count: inquiries.filter((i) => i.status === 'read').length },
                      { id: 'archived', label: 'Archived', count: inquiries.filter((i) => i.status === 'archived').length },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setInquiryFilter(f.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1 ${
                          inquiryFilter === f.id
                            ? 'bg-emerald-500 text-slate-950 font-bold shadow'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <span>{f.label}</span>
                        <span className="text-[10px] font-mono">({f.count})</span>
                      </button>
                    ))}
                  </div>

                  {inquiries.length > 0 && (
                    <button
                      type="button"
                      onClick={handleExportInquiriesCSV}
                      className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all flex items-center space-x-1.5 shadow-sm"
                      title="Download Leads as CSV / Excel"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Export CSV</span>
                    </button>
                  )}
                </div>
              </div>

              {inquiries.filter((inq) => (inquiryFilter === 'all' ? inq.status !== 'archived' : inq.status === inquiryFilter)).length === 0 ? (
                <div className="text-center py-12 px-4 rounded-2xl bg-slate-900/40 border border-dashed border-slate-800 space-y-2">
                  <MessageSquare className="w-8 h-8 text-slate-500 mx-auto mb-1" />
                  <p className="text-xs font-bold text-slate-300">No {inquiryFilter} inquiries found</p>
                  <p className="text-[11px] text-slate-500">
                    Visitors can contact you directly by clicking "Get in Touch" on your public profile.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {inquiries
                    .filter((inq) => (inquiryFilter === 'all' ? inq.status !== 'archived' : inq.status === inquiryFilter))
                    .map((inq) => (
                      <div
                        key={inq._id}
                        className={`p-4 rounded-xl border transition-all ${
                          inq.status === 'unread'
                            ? 'bg-slate-900/90 border-emerald-500/40 shadow-sm'
                            : 'bg-slate-900/50 border-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-bold text-white">{inq.senderName}</span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(inq.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400">{inq.senderEmail} {inq.senderPhone && `• ${inq.senderPhone}`}</p>
                        <p className="text-xs text-slate-300 mt-2 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 leading-relaxed">
                          {inq.message}
                        </p>
                        <div className="flex flex-wrap items-center justify-end gap-2 mt-3 pt-1">
                          {inq.senderUsername && (
                            <button
                              type="button"
                              onClick={() => navigate(`/messages/${inq.senderUsername}`)}
                              className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-bold flex items-center space-x-1 shadow-sm transition-colors"
                            >
                              <MessageSquare className="w-3 h-3" />
                              <span>Chat Now</span>
                            </button>
                          )}
                          {inq.senderPhone && (
                            <a
                              href={`https://wa.me/${String(inq.senderPhone).replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-teal-500/10 border border-teal-500/30 text-teal-400 text-[11px] font-bold"
                            >
                              WhatsApp
                            </a>
                          )}
                          <a
                            href={`mailto:${inq.senderEmail}?subject=Re: Inquiry from MyProfile`}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold"
                          >
                            Reply via Email
                          </a>
                          <button
                            type="button"
                            onClick={() => handleUpdateInquiryStatus(inq._id, inq.status === 'read' ? 'unread' : 'read')}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-semibold"
                          >
                            {inq.status === 'read' ? 'Mark Unread' : 'Mark Read'}
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: Visitor Analytics */}
          {activeStudioTab === 'analytics' && (
            <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-base font-bold text-white flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4 text-emerald-400" />
                  <span>Real-Time Profile Analytics</span>
                </h2>
                <div className="flex items-center space-x-4 text-xs font-mono">
                  <span className="text-emerald-400 font-bold">👁️ {analytics.totalViews || 0} views</span>
                  <span className="text-cyan-400 font-bold">🖱️ {analytics.totalClicks || 0} clicks</span>
                </div>
              </div>

              {/* 7-Day Trend */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-300 flex items-center space-x-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  <span>7-Day View Trend</span>
                </span>
                <div className="flex items-end space-x-2.5 h-32 pt-4 pb-2 px-4 bg-slate-900/60 rounded-xl border border-slate-800">
                  {analytics.recentViews?.map((item, idx) => {
                    const maxViews = Math.max(...(analytics.recentViews.map((v) => v.views) || [1]), 1);
                    const barHeight = Math.max((item.views / maxViews) * 100, 8);
                    const dayLabel = new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' });
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full">
                        <span className="text-[9px] font-mono text-emerald-400 mb-1">{item.views}</span>
                        <div
                          className="w-full max-w-[24px] rounded-t-md bg-gradient-to-t from-emerald-600 to-teal-400"
                          style={{ height: `${barHeight}%` }}
                        />
                        <span className="text-[9px] text-slate-400 mt-1">{dayLabel}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Top Links */}
              <div className="space-y-2 pt-2">
                <span className="text-xs font-bold text-slate-300">Top Clicked Links</span>
                <div className="space-y-2">
                  {!analytics.topLinks || analytics.topLinks.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3 text-center">No link clicks recorded yet.</p>
                  ) : (
                    analytics.topLinks.map((link, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs"
                      >
                        <span className="text-slate-200 font-medium">{link.label}</span>
                        <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-mono text-[10px] font-bold">
                          {link.count} clicks
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Sticky Live Smartphone Mockup (Desktop) */}
        <div className="hidden xl:block xl:col-span-5 sticky top-24">
          <div className="glass-panel p-6 rounded-3xl border border-slate-800/80 shadow-2xl flex flex-col items-center">
            <div className="w-full flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-white">Live Mobile Chassis</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Instant Preview
              </span>
            </div>
            <MobileDeviceFrame
              profile={{
                ...profile,
                ...formData,
                contactDetails: {
                  email: formData.contactEmail,
                  phone: formData.contactPhone,
                  showEmail: formData.showEmail,
                  showPhone: formData.showPhone,
                },
              }}
              sections={sections}
            />
          </div>
        </div>
      </div>

      {/* MODAL 1: AI Bio Helper Modal */}
      {aiBioModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-emerald-400">
                <Sparkles className="w-4 h-4" />
                <h3 className="text-base font-bold text-white">✨ AI Bio Generator Helper</h3>
              </div>
              <button onClick={() => setAiBioModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Tone of Voice</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['professional', 'creative', 'minimalist', 'punchy'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setAiBioTone(t)}
                    className={`py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                      aiBioTone === t
                        ? 'bg-emerald-500 text-slate-950 shadow'
                        : 'bg-slate-900 border border-slate-700 text-slate-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Keywords & Specializations (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. React, Fullstack, Open Source, Scalable UI"
                value={aiBioKeywords}
                onChange={(e) => setAiBioKeywords(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
              />
            </div>

            <button
              type="button"
              disabled={aiBioLoading}
              onClick={handleGenerateAiBio}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold text-xs shadow-md transition-all disabled:opacity-50"
            >
              {aiBioLoading ? 'Generating AI Suggestions...' : '✨ Generate Smart Bios'}
            </button>

            {aiBioSuggestions.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="text-xs font-bold text-slate-300">Click a suggestion to apply:</p>
                {aiBioSuggestions.map((sug, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      setFormData({ ...formData, bio: sug });
                      setAiBioModal(false);
                      toast.success('Bio applied! Click "Save Changes" to persist.');
                    }}
                    className="p-3 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-emerald-500/60 cursor-pointer text-xs text-slate-200 transition-all leading-relaxed"
                  >
                    {sug}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 2: AI Caption Helper Modal */}
      {aiCaptionModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-cyan-400">
                <Sparkles className="w-4 h-4" />
                <h3 className="text-base font-bold text-white">✨ AI Reel Caption Generator</h3>
              </div>
              <button onClick={() => setAiCaptionModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Reel Topic / Highlight</label>
              <input
                type="text"
                placeholder="e.g. Behind the scenes building our new mobile app"
                value={aiCaptionTopic}
                onChange={(e) => setAiCaptionTopic(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Style</label>
              <div className="grid grid-cols-3 gap-2">
                {['engaging', 'punchy', 'creative'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setAiCaptionTone(t)}
                    className={`py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                      aiCaptionTone === t
                        ? 'bg-cyan-500 text-slate-950 shadow'
                        : 'bg-slate-900 border border-slate-700 text-slate-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={aiCaptionLoading}
              onClick={handleGenerateAiCaption}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 text-slate-950 font-bold text-xs shadow-md transition-all disabled:opacity-50"
            >
              {aiCaptionLoading ? 'Generating Captions...' : '✨ Generate Captions & Hashtags'}
            </button>

            {aiCaptionSuggestions.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="text-xs font-bold text-slate-300">Click a caption to apply to your reel:</p>
                {aiCaptionSuggestions.map((sug, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      setReelForm({ ...reelForm, caption: sug });
                      setAiCaptionModal(false);
                      toast.success('Caption applied to reel!');
                    }}
                    className="p-3 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-cyan-500/60 cursor-pointer text-xs text-slate-200 transition-all leading-relaxed"
                  >
                    {sug}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 3: Add / Edit Section Modal */}
      {newSectionModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleAddSection}
            className="w-full max-w-lg glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 my-auto shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">
                  {editingSectionId ? 'Edit Section' : 'Add New Section'}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Add details, tags, or photos to display on your public profile
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewSectionModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Section Type</label>
                <select
                  value={sectionForm.type}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    const isDefaultTitle =
                      !sectionForm.title.trim() ||
                      sectionForm.title === 'About Me' ||
                      Object.values(SECTION_TYPE_DEFAULTS).includes(sectionForm.title);
                    setSectionForm((prev) => ({
                      ...prev,
                      type: nextType,
                      title: isDefaultTitle ? (SECTION_TYPE_DEFAULTS[nextType] || prev.title) : prev.title,
                    }));
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                >
                  <option value="about">About Us / Narrative</option>
                  <option value="business_info">Contact &amp; Business Info</option>
                  <option value="skills">Skills &amp; Tags</option>
                  <option value="services">Services Offered</option>
                  <option value="products">Products &amp; Catalog</option>
                  <option value="portfolio">Portfolio &amp; Projects</option>
                  <option value="experience">Experience &amp; Milestones</option>
                  <option value="education">Education &amp; Certifications</option>
                  <option value="achievements">Achievements &amp; Awards</option>
                  <option value="faq">FAQ &amp; Details</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Section Heading *</label>
                <input
                  type="text"
                  value={sectionForm.title}
                  onChange={(e) => setSectionForm({ ...sectionForm, title: e.target.value })}
                  placeholder="e.g. Our Services, Key Projects"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  required
                />
              </div>
            </div>

            {ITEM_CAPABLE_TYPES.has(sectionForm.type) && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">
                  Add Items / Tags <span className="text-slate-500 font-normal">(press Enter or click Add)</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder={
                      sectionForm.type === 'services'
                        ? 'e.g. Web Development, SEO Audit'
                        : sectionForm.type === 'portfolio'
                        ? 'e.g. E-Commerce App, Brand Redesign'
                        : 'Type an item and press Enter...'
                    }
                    value={sectionItemInput}
                    onChange={(e) => setSectionItemInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSectionItem();
                      }
                    }}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                  <button
                    type="button"
                    onClick={handleAddSectionItem}
                    className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold shrink-0 transition-colors"
                  >
                    + Add
                  </button>
                </div>

                {(sectionForm.itemsList || []).length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {sectionForm.itemsList.map((item, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700 text-xs font-medium text-slate-100"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setSectionForm((prev) => {
                              const next = prev.itemsList.filter((_, i) => i !== idx);
                              return { ...prev, itemsList: next, itemsString: next.join(', ') };
                            })
                          }
                          className="text-slate-400 hover:text-rose-400 transition-colors"
                          aria-label={`Remove ${item}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {ITEM_CAPABLE_TYPES.has(sectionForm.type)
                  ? 'Description / Overview (Optional)'
                  : 'Section Content'}
              </label>
              <textarea
                rows={4}
                value={sectionForm.text}
                onChange={(e) => setSectionForm({ ...sectionForm, text: e.target.value })}
                placeholder="Write a clear summary, details, or story for this section..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 resize-y"
              />
            </div>

            {/* Section Image Upload */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-300">
                  Section Images <span className="text-slate-500 font-normal">(Optional, up to 6)</span>
                </label>
                <label className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold hover:bg-emerald-500/25 cursor-pointer transition-colors">
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>{uploadingSectionImages ? 'Uploading...' : '+ Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleSectionImagesUpload}
                    disabled={uploadingSectionImages || (sectionForm.images?.length || 0) >= 6}
                    className="hidden"
                  />
                </label>
              </div>

              {sectionForm.images?.length > 0 ? (
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {sectionForm.images.map((imgUrl, idx) => (
                    <div
                      key={idx}
                      className="relative group rounded-xl overflow-hidden border border-slate-700 bg-slate-900 aspect-video"
                    >
                      <img src={imgUrl} alt={`Section ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setSectionForm((prev) => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute top-1 right-1 p-1 rounded-full bg-black/75 text-white hover:bg-rose-600 transition-colors"
                        title="Remove image"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-xl border border-dashed border-slate-800 bg-slate-900/40 text-center">
                  <ImageIcon className="w-5 h-5 text-slate-500 mx-auto mb-1" />
                  <p className="text-[11px] text-slate-500">
                    Upload photos to showcase your About Us, Services, or work visually
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => setNewSectionModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploadingSectionImages || !sectionForm.title.trim()}
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg transition-all active:scale-95 disabled:opacity-50"
              >
                {editingSectionId ? 'Update Section' : 'Save Section'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 4: Post Reel Modal */}
      {reelModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-lg glass-panel p-5 sm:p-6 rounded-3xl border border-slate-800 space-y-4 shadow-2xl my-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Video className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white">Post Short-Form Reel / Showcase</h3>
                  <p className="text-[10px] sm:text-[11px] text-slate-400">Direct gallery upload to Cloudinary High-Speed CDN</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReelModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Source Switcher: Gallery vs URL */}
            <div className="grid grid-cols-2 p-1 bg-slate-900/90 rounded-xl border border-slate-800 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setReelUploadSource('gallery')}
                className={`py-2 rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                  reelUploadSource === 'gallery'
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FolderOpen className="w-3.5 h-3.5" />
                <span>Upload from Gallery</span>
              </button>
              <button
                type="button"
                onClick={() => setReelUploadSource('url')}
                className={`py-2 rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                  reelUploadSource === 'url'
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Paste Media Link</span>
              </button>
            </div>

            {/* Hidden Gallery Input */}
            <input
              ref={reelFileInputRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm,image/*"
              onChange={handleReelFileSelect}
              disabled={uploadingReelFile}
              className="hidden"
            />

            {/* 1. GALLERY UPLOAD VIEW */}
            {reelUploadSource === 'gallery' && (
              <div className="space-y-3">
                {/* When no file chosen yet */}
                {!reelForm.videoUrl && !reelFilePreviewUrl && !uploadingReelFile && (
                  <div
                    onClick={() => reelFileInputRef.current?.click()}
                    className="p-6 sm:p-8 rounded-2xl border-2 border-dashed border-emerald-500/40 bg-emerald-500/5 hover:bg-emerald-500/10 transition-all text-center cursor-pointer flex flex-col items-center justify-center space-y-3 group"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <UploadCloud className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white group-hover:text-emerald-400 transition-colors">
                        Click to Choose Video or Photo from Gallery
                      </p>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm">
                        Direct high-speed upload to Cloudinary • Supports MP4, MOV, WebM, JPG, PNG (Max 100MB)
                      </p>
                    </div>
                    <button
                      type="button"
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-emerald-500/20"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>📁 Open Device Gallery / Files</span>
                    </button>
                  </div>
                )}

                {/* Real-Time Uploading Progress Bar */}
                {uploadingReelFile && (
                  <div className="p-4 rounded-2xl bg-slate-900 border border-cyan-500/30 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold text-cyan-400">
                      <div className="flex items-center space-x-2">
                        <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                        <span>Uploading directly to Cloudinary CDN...</span>
                      </div>
                      <span className="font-mono text-sm">{reelUploadProgress}%</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-200"
                        style={{ width: `${reelUploadProgress}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono truncate">{uploadedReelFileName}</p>
                  </div>
                )}

                {/* Uploaded Media Live Preview Card */}
                {(reelFilePreviewUrl || reelForm.videoUrl) && !uploadingReelFile && (
                  <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-emerald-500/30 space-y-3">
                    <div className="relative rounded-xl overflow-hidden bg-black max-h-52 flex items-center justify-center">
                      {reelForm.mediaType === 'image' ? (
                        <img
                          src={reelFilePreviewUrl || reelForm.videoUrl}
                          alt="Reel Media Preview"
                          className="w-full max-h-52 object-contain"
                        />
                      ) : (
                        <video
                          src={reelFilePreviewUrl || reelForm.videoUrl}
                          controls
                          playsInline
                          className="w-full max-h-52 object-contain bg-black"
                        />
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800">
                      <div className="flex items-center space-x-1.5 text-xs text-emerald-400 font-bold truncate">
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                        <span className="truncate">Saved directly to Cloudinary CDN</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => reelFileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-bold shrink-0 transition-colors flex items-center space-x-1"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Change Media</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. URL LINK VIEW */}
            {reelUploadSource === 'url' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-400">Video / Media URL (Or Paste CDN Link)</label>
                <input
                  type="url"
                  placeholder="https://... or video CDN URL"
                  value={reelForm.videoUrl}
                  onChange={(e) => setReelForm({ ...reelForm, videoUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 font-mono"
                  required
                />
              </div>
            )}

            {/* Caption Input with AI Helper */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-400">Caption</label>
                <button
                  type="button"
                  onClick={() => setAiCaptionModal(true)}
                  className="text-[11px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center space-x-1"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>✨ AI Caption Helper</span>
                </button>
              </div>
              <textarea
                rows={2}
                placeholder="Tell viewers what this reel is about..."
                value={reelForm.caption}
                onChange={(e) => setReelForm({ ...reelForm, caption: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 placeholder-slate-500"
              />
            </div>

            {/* Duration and Visibility Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Duration (1-60s)</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={reelForm.durationSeconds}
                  onChange={(e) => setReelForm({ ...reelForm, durationSeconds: parseInt(e.target.value, 10) || 15 })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Visibility</label>
                <select
                  value={reelForm.visibility}
                  onChange={(e) => setReelForm({ ...reelForm, visibility: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                >
                  <option value="public">Public (Everyone)</option>
                  <option value="profile-only">Profile Only</option>
                  <option value="private">Private (Only Me)</option>
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setReelModal(false)}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateReel}
                disabled={uploadingReelFile || !reelForm.videoUrl}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50 flex items-center space-x-1.5"
              >
                {uploadingReelFile ? (
                  <span>Uploading to Cloudinary ({reelUploadProgress}%)...</span>
                ) : (
                  <span>✨ Post Reel</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Edit Reel Modal */}
      {editReelModal && editingReel && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Pencil className="w-4 h-4 text-emerald-400" />
                <span>Edit Reel Details</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditReelModal(false);
                  setEditingReel(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center space-x-3 p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
              <div className="w-14 h-20 rounded-xl overflow-hidden bg-black flex-shrink-0">
                <img
                  src={editingReel.thumbnailUrl || editingReel.videoUrl}
                  alt={editingReel.caption}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-[11px] text-slate-400 space-y-1 overflow-hidden">
                <p className="font-bold text-white truncate">{editingReel.caption || 'Reel showcase'}</p>
                <p>Views: <span className="font-mono text-emerald-400">{editingReel.viewsCount || 0}</span></p>
                <p>Duration: <span className="font-mono text-cyan-400">{editingReel.durationSeconds || 15}s</span></p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Caption</label>
              <textarea
                rows={3}
                placeholder="Update reel caption..."
                value={editReelForm.caption}
                onChange={(e) => setEditReelForm({ ...editReelForm, caption: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
                maxLength={300}
              />
              <span className="text-[10px] text-slate-500 float-right mt-1">
                {editReelForm.caption.length}/300 characters
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Visibility</label>
              <select
                value={editReelForm.visibility}
                onChange={(e) => setEditReelForm({ ...editReelForm, visibility: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
              >
                <option value="public">Public (Feed & Profile)</option>
                <option value="profile-only">Profile Only</option>
                <option value="private">Private (Owner Only)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Custom Thumbnail URL (Optional)</label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={editReelForm.thumbnailUrl}
                onChange={(e) => setEditReelForm({ ...editReelForm, thumbnailUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs"
              />
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setEditReelModal(false);
                  setEditingReel(null);
                }}
                className="px-4 py-2 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEditReel}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-emerald-500/20"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: QR Fullscreen Modal */}
      {qrModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="w-full max-w-sm glass-panel p-8 rounded-3xl border border-slate-800 text-center space-y-5">
            <h3 className="text-lg font-bold text-white">{profile?.name}</h3>
            <p className="text-xs text-slate-400">Scan to open digital identity</p>
            <QRCodeImage
              value={profileUrl}
              size={240}
              alt="Profile QR Code"
              className="w-60 h-60 mx-auto rounded-2xl p-3 bg-white shadow-2xl"
            />
            <p className="text-xs font-mono text-emerald-400">{profileUrl}</p>
            <button
              type="button"
              onClick={() => setQrModalOpen(false)}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* MODAL 6: Mobile Live Frame Modal (Screens < xl) */}
      {mobilePreviewOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative max-w-sm w-full flex flex-col items-center my-auto">
            <button
              type="button"
              onClick={() => setMobilePreviewOpen(false)}
              className="absolute -top-12 right-0 p-2 text-slate-300 hover:text-white rounded-full bg-slate-900/90 border border-slate-700 shadow-lg flex items-center justify-center"
              aria-label="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
            <MobileDeviceFrame
              profile={{
                ...profile,
                ...formData,
                contactDetails: {
                  email: formData.contactEmail,
                  phone: formData.contactPhone,
                  showEmail: formData.showEmail,
                  showPhone: formData.showPhone,
                },
              }}
              sections={sections}
            />
          </div>
        </div>
      )}

      {/* MODAL 7: Boost Reel / Post Modal */}
      {boostModalReel && (
        <BoostReelModal
          reel={boostModalReel}
          onClose={() => setBoostModalReel(null)}
          onBoosted={(boostedReel) => {
            setMyReels((prev) =>
              prev.map((r) =>
                r._id === boostedReel._id
                  ? {
                      ...r,
                      boostCount: boostedReel.boostCount,
                      boostedUntil: boostedReel.boostedUntil,
                      isBoosted: true,
                    }
                  : r
              )
            );
          }}
        />
      )}
    </div>
  );
};

export default DashboardPage;
