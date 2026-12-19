import React, { useState, useEffect } from 'react';
import {
  X,
  UploadCloud,
  Image as ImageIcon,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Star,
  Eye,
  EyeOff,
  Sparkles,
  Link2,
} from 'lucide-react';
import api from '../../api/client';
import { uploadToCloudinary } from '../../utils/cloudinary';

export const SECTION_TYPE_OPTIONS = [
  { value: 'photos', label: 'Photo Gallery & Showcase', icon: '🖼️', defaultTitle: 'Photo Showcase' },
  { value: 'about', label: 'About Us / Story', icon: '📖', defaultTitle: 'About Us' },
  { value: 'services', label: 'Services & Pricing', icon: '🛠️', defaultTitle: 'Our Services' },
  { value: 'products', label: 'Products & Catalog', icon: '🛍️', defaultTitle: 'Products & Catalog' },
  { value: 'rate_card', label: 'Rate Card / Packages', icon: '📋', defaultTitle: 'Rate Card & Packages' },
  { value: 'menu', label: 'Food / Drink Menu', icon: '🍽️', defaultTitle: 'Menu & Specials' },
  { value: 'portfolio', label: 'Portfolio & Projects', icon: '🚀', defaultTitle: 'Portfolio & Projects' },
  { value: 'experience', label: 'Experience & Milestones', icon: '💼', defaultTitle: 'Experience & Milestones' },
  { value: 'education', label: 'Education & Certifications', icon: '🎓', defaultTitle: 'Education & Certifications' },
  { value: 'skills', label: 'Skills & Highlights', icon: '⚡', defaultTitle: 'Skills & Expertise' },
  { value: 'achievements', label: 'Achievements', icon: '🏆', defaultTitle: 'Achievements & Milestones' },
  { value: 'awards', label: 'Awards & Recognition', icon: '🥇', defaultTitle: 'Awards & Recognition' },
  { value: 'faq', label: 'FAQ (Questions & Answers)', icon: '❓', defaultTitle: 'Frequently Asked Questions' },
  { value: 'business_info', label: 'Contact & Business Info', icon: '🏢', defaultTitle: 'Business Information' },
];

export const SECTION_TYPE_DEFAULTS = Object.fromEntries(
  SECTION_TYPE_OPTIONS.map((opt) => [opt.value, opt.defaultTitle])
);

const CATALOG_TYPES = new Set(['services', 'products', 'rate_card', 'menu']);
const TIMELINE_TYPES = new Set(['experience', 'education']);
const TAG_TYPES = new Set(['skills', 'achievements', 'awards']);

const MAX_SECTION_IMAGES = 8;

const QUICK_STARTERS = [
  {
    id: 'photo-story',
    label: '🖼️ Photo Gallery + Info',
    type: 'photos',
    title: 'Project & Workspace Showcase',
    text: '',
    structuredItems: [],
    tags: [],
  },
  {
    id: 'services-rates',
    label: '🛠️ Services + Rates',
    type: 'services',
    title: 'Our Services & Packages',
    text: '',
    structuredItems: [{ title: '', meta: '', period: '', link: '', description: '' }],
    tags: [],
  },
  {
    id: 'portfolio-case',
    label: '🚀 Project + Link',
    type: 'portfolio',
    title: 'Featured Work & Projects',
    text: '',
    structuredItems: [{ title: '', meta: '', period: '', link: '', description: '' }],
    tags: [],
  },
  {
    id: 'faq-list',
    label: '❓ Q & A (FAQ)',
    type: 'faq',
    title: 'Frequently Asked Questions',
    text: '',
    structuredItems: [{ title: '', meta: '', period: '', link: '', description: '' }],
    tags: [],
  },
];

function parseInitialItems(sec) {
  const rawItems = Array.isArray(sec?.content?.items) ? sec.content.items : [];
  const tags = [];
  const structured = [];

  rawItems.forEach((item) => {
    if (typeof item === 'object' && item !== null) {
      const title = String(item.title || item.question || item.role || item.degree || item.name || '').trim();
      const meta = String(item.price || item.rate || item.cost || item.company || item.institution || item.school || '').trim();
      const period = String(item.period || item.year || '').trim();
      const link = String(item.link || item.url || '').trim();
      const description = String(item.description || item.answer || item.desc || item.details || '').trim();
      if (title) {
        tags.push(title);
        structured.push({ title, meta, period, link, description });
      }
    } else if (typeof item === 'string' && item.trim()) {
      const parts = item.split('|').map((p) => p.trim());
      const title = parts[0] || item.trim();
      tags.push(title);
      structured.push({
        title,
        meta: parts[1] || '',
        period: parts.length >= 4 ? parts[2] : '',
        link: '',
        description: parts.length >= 4 ? parts[3] : parts[2] || '',
      });
    }
  });

  return { tags, structured };
}

function parseInitialImages(sec) {
  const rawUrls =
    Array.isArray(sec?.content?.images) && sec.content.images.length > 0
      ? sec.content.images
      : sec?.content?.imageUrl
      ? [sec.content.imageUrl]
      : [];
  const captions = Array.isArray(sec?.content?.imageCaptions) ? sec.content.imageCaptions : [];
  return rawUrls
    .filter(Boolean)
    .slice(0, MAX_SECTION_IMAGES)
    .map((url, idx) => ({
      url,
      caption: String(captions[idx] || ''),
    }));
}

export default function SectionEditorModal({
  open,
  initialSection,
  onClose,
  onSaved,
  toast,
}) {
  const isEditing = Boolean(initialSection?._id);

  const [type, setType] = useState('photos');
  const [title, setTitle] = useState('Photo Showcase');
  const [text, setText] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [structuredItems, setStructuredItems] = useState([]);
  const [draftItem, setDraftItem] = useState({
    title: '',
    meta: '',
    period: '',
    link: '',
    description: '',
  });
  const [images, setImages] = useState([]); // [{ url, caption }]
  const [uploadingImages, setUploadingImages] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialSection) {
      const secType = initialSection.type || 'about';
      const parsed = parseInitialItems(initialSection);
      setType(secType);
      setTitle(initialSection.title || SECTION_TYPE_DEFAULTS[secType] || '');
      setText(initialSection.content?.text || '');
      setVisibility(initialSection.visibility === 'private' ? 'private' : 'public');
      setTags(parsed.tags);
      setStructuredItems(parsed.structured);
      setImages(parseInitialImages(initialSection));
    } else {
      setType('photos');
      setTitle('Photo Showcase');
      setText('');
      setVisibility('public');
      setTags([]);
      setStructuredItems([]);
      setImages([]);
    }
    setTagInput('');
    setDraftItem({ title: '', meta: '', period: '', link: '', description: '' });
  }, [initialSection, open]);

  if (!open) return null;

  const isCatalog = CATALOG_TYPES.has(type);
  const isPortfolio = type === 'portfolio';
  const isTimeline = TIMELINE_TYPES.has(type);
  const isFaq = type === 'faq';
  const isTagType = TAG_TYPES.has(type);
  const isStructured = isCatalog || isPortfolio || isTimeline || isFaq;

  const handleTypeChange = (nextType) => {
    const isDefault =
      !title.trim() ||
      title === 'About Me' ||
      Object.values(SECTION_TYPE_DEFAULTS).includes(title);
    setType(nextType);
    if (isDefault) {
      setTitle(SECTION_TYPE_DEFAULTS[nextType] || title);
    }
  };

  const applyQuickStarter = (starter) => {
    setType(starter.type);
    setTitle(starter.title);
    toast?.info(`Template ready: ${starter.label}`);
  };

  const handleAddTags = () => {
    const parts = tagInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) return;
    setTags((prev) => Array.from(new Set([...prev, ...parts])));
    setTagInput('');
  };

  const handleAddStructuredItem = () => {
    if (!draftItem.title.trim()) {
      toast?.error(isFaq ? 'Please enter a question first.' : 'Please enter an item title first.');
      return;
    }
    setStructuredItems((prev) => [
      ...prev,
      {
        title: draftItem.title.trim(),
        meta: draftItem.meta.trim(),
        period: draftItem.period.trim(),
        link: draftItem.link.trim(),
        description: draftItem.description.trim(),
      },
    ]);
    setDraftItem({ title: '', meta: '', period: '', link: '', description: '' });
  };

  const uploadFiles = async (fileList) => {
    const remaining = Math.max(0, MAX_SECTION_IMAGES - images.length);
    if (remaining === 0) {
      toast?.info(`Maximum ${MAX_SECTION_IMAGES} images allowed per section.`);
      return;
    }
    const files = Array.from(fileList || []).filter((f) => f.type?.startsWith('image/')).slice(0, remaining);
    if (!files.length) return;

    setUploadingImages(true);
    try {
      const uploaded = [];
      for (const file of files) {
        let imageUrl = '';
        try {
          const cloudResult = await uploadToCloudinary(file, null, 'sections');
          if (cloudResult?.url) imageUrl = cloudResult.url;
        } catch {
          const fd = new FormData();
          fd.append('photo', file);
          const fallbackRes = await api.post('/profiles/me/sections/upload-image', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          imageUrl = fallbackRes.data?.data?.url || '';
        }
        if (imageUrl) uploaded.push({ url: imageUrl, caption: '' });
      }
      if (uploaded.length > 0) {
        setImages((prev) => [...prev, ...uploaded].slice(0, MAX_SECTION_IMAGES));
        toast?.success(`${uploaded.length} image${uploaded.length > 1 ? 's' : ''} uploaded!`);
      }
    } catch (err) {
      toast?.error(err.response?.data?.message || err.message || 'Failed to upload image');
    } finally {
      setUploadingImages(false);
    }
  };

  const moveImage = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const makePrimaryImage = (index) => {
    if (index === 0) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      return [item, ...copy];
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast?.error('Please enter a section heading.');
      return;
    }

    const cleanImages = images.filter((img) => img?.url);
    const imageUrls = cleanImages.map((img) => img.url);
    const imageCaptions = cleanImages.map((img) => String(img.caption || '').trim());
    const hasCaptions = imageCaptions.some(Boolean);

    const content = {};
    if (text.trim()) {
      content.text = text.trim();
    }

    if (isStructured) {
      const pending = draftItem.title.trim() ? [draftItem] : [];
      const merged = [...structuredItems, ...pending].filter((it) => it.title?.trim());
      if (merged.length > 0) {
        content.items = merged.map((it) => {
          if (isCatalog) {
            return {
              title: it.title.trim(),
              price: it.meta.trim(),
              description: it.description.trim(),
            };
          }
          if (isPortfolio) {
            return {
              title: it.title.trim(),
              link: it.link.trim(),
              description: it.description.trim(),
            };
          }
          if (isFaq) {
            return {
              title: it.title.trim(),
              question: it.title.trim(),
              description: it.description.trim(),
              answer: it.description.trim(),
            };
          }
          return {
            title: it.title.trim(),
            role: it.title.trim(),
            company: it.meta.trim(),
            institution: it.meta.trim(),
            period: it.period.trim(),
            description: it.description.trim(),
          };
        });
      }
    } else if (isTagType) {
      const pending = tagInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const merged = Array.from(new Set([...tags, ...pending]));
      if (merged.length > 0) {
        content.items = merged;
      }
    }

    if (imageUrls.length > 0) {
      content.imageUrl = imageUrls[0];
      content.images = imageUrls;
      if (hasCaptions) {
        content.imageCaptions = imageCaptions;
      }
    }

    if (!content.text && (!content.items || content.items.length === 0) && imageUrls.length === 0) {
      toast?.error('Please add description, items, or at least one photo.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        type,
        title: title.trim(),
        visibility,
        content,
      };

      const res = isEditing
        ? await api.put(`/profiles/me/sections/${initialSection._id}`, payload)
        : await api.post('/profiles/me/sections', payload);

      if (res.data?.success) {
        toast?.success(isEditing ? 'Section updated successfully!' : 'Section added successfully!');
        onSaved?.(res.data.data, isEditing);
        onClose?.();
      }
    } catch (err) {
      toast?.error(err.response?.data?.message || (isEditing ? 'Failed to update section' : 'Failed to add section'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl glass-panel p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-4 my-auto shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>{isEditing ? 'Edit Profile Section' : 'Add Rich Profile Section'}</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Add photos with captions, structured services/projects/FAQ, and rich information
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1-Click Starter Templates (for new sections) */}
        {!isEditing && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Quick Templates
            </span>
            <div className="flex flex-wrap gap-2">
              {QUICK_STARTERS.map((starter) => (
                <button
                  key={starter.id}
                  type="button"
                  onClick={() => applyQuickStarter(starter)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    type === starter.type
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {starter.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Section Type, Title, Visibility */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Section Category</label>
            <select
              value={type}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            >
              {SECTION_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.icon} {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Section Heading *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Our Projects, Services, Gallery"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Visibility</label>
            <button
              type="button"
              onClick={() => setVisibility((v) => (v === 'public' ? 'private' : 'public'))}
              className={`w-full px-2.5 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 transition-colors ${
                visibility === 'public'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-slate-900 border-slate-700 text-slate-400'
              }`}
              title={visibility === 'public' ? 'Visible on public profile' : 'Hidden draft'}
            >
              {visibility === 'public' ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{visibility === 'public' ? 'Public' : 'Draft'}</span>
            </button>
          </div>
        </div>

        {/* Structured Items Builder (Catalog / Portfolio / Timeline / FAQ) */}
        {isStructured && (
          <div className="space-y-2.5 p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200">
                {isCatalog && `Services / Items (${structuredItems.length})`}
                {isPortfolio && `Projects / Case Studies (${structuredItems.length})`}
                {isTimeline && `Entries (${structuredItems.length})`}
                {isFaq && `Questions & Answers (${structuredItems.length})`}
              </label>
            </div>

            {structuredItems.length > 0 && (
              <div className="space-y-2">
                {structuredItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-950/70 border border-slate-800"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-white">{item.title}</span>
                        {item.meta && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 text-[11px] font-semibold">
                            {item.meta}
                          </span>
                        )}
                        {item.period && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[11px]">
                            {item.period}
                          </span>
                        )}
                        {item.link && (
                          <span className="text-[11px] text-sky-400 inline-flex items-center gap-1 truncate max-w-[200px]">
                            <Link2 className="w-3 h-3 shrink-0" />
                            {item.link}
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="text-[11px] text-slate-400 leading-relaxed">{item.description}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setStructuredItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1 text-slate-400 hover:text-rose-400 transition-colors shrink-0"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add Item Form */}
            <div className="space-y-2 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={draftItem.title}
                  onChange={(e) => setDraftItem((d) => ({ ...d, title: e.target.value }))}
                  placeholder={
                    isFaq
                      ? 'Question (e.g. What are your consultation timings?)'
                      : isPortfolio
                      ? 'Project Title (e.g. Solar Plant 50kW)'
                      : isTimeline
                      ? type === 'education'
                        ? 'Degree / Certificate'
                        : 'Role / Milestone'
                      : 'Item / Service Name'
                  }
                  className={`${
                    isFaq ? 'sm:col-span-12' : isPortfolio ? 'sm:col-span-7' : isTimeline ? 'sm:col-span-5' : 'sm:col-span-8'
                  } px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500`}
                />
                {isCatalog && (
                  <input
                    type="text"
                    value={draftItem.meta}
                    onChange={(e) => setDraftItem((d) => ({ ...d, meta: e.target.value }))}
                    placeholder="Price (e.g. ₹999)"
                    className="sm:col-span-4 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                  />
                )}
                {isPortfolio && (
                  <input
                    type="url"
                    value={draftItem.link}
                    onChange={(e) => setDraftItem((d) => ({ ...d, link: e.target.value }))}
                    placeholder="Project URL (optional)"
                    className="sm:col-span-5 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                  />
                )}
                {isTimeline && (
                  <>
                    <input
                      type="text"
                      value={draftItem.meta}
                      onChange={(e) => setDraftItem((d) => ({ ...d, meta: e.target.value }))}
                      placeholder={type === 'education' ? 'Institute' : 'Company'}
                      className="sm:col-span-4 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="text"
                      value={draftItem.period}
                      onChange={(e) => setDraftItem((d) => ({ ...d, period: e.target.value }))}
                      placeholder="Year / Period"
                      className="sm:col-span-3 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={draftItem.description}
                  onChange={(e) => setDraftItem((d) => ({ ...d, description: e.target.value }))}
                  placeholder={isFaq ? 'Answer...' : 'Short description or details (optional)'}
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleAddStructuredItem}
                  className="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold inline-flex items-center justify-center gap-1 shrink-0 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isFaq ? 'Add Q&A' : 'Add Item'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tag Pills Builder (Skills / Achievements / Awards) */}
        {isTagType && (
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Add Tags / Highlights <span className="text-slate-500 font-normal">(press Enter or comma)</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="Type an item and press Enter..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTags();
                  }
                }}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
              <button
                type="button"
                onClick={handleAddTags}
                className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold shrink-0 transition-colors"
              >
                + Add
              </button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-800/90 border border-slate-700 text-xs font-medium text-slate-100"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => setTags((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-400 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Section Body / Story */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">
            {isStructured || isTagType ? 'Overview / Extra Information (Optional)' : 'Section Details / Description'}
          </label>
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write detailed info, highlights, timings, specs, or story..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 resize-y"
          />
        </div>

        {/* Multi-Image Upload with Captions & Reorder */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            uploadFiles(e.dataTransfer.files);
          }}
          className={`space-y-3 p-3.5 rounded-2xl border transition-colors ${
            isDragging
              ? 'border-emerald-500 bg-emerald-500/10'
              : 'border-slate-800 bg-slate-900/40'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-200">
                Section Photos ({images.length}/{MAX_SECTION_IMAGES})
              </label>
              <p className="text-[11px] text-slate-400">
                Drag & drop or upload images, add captions, and reorder them
              </p>
            </div>
            <label className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold hover:bg-emerald-500/25 cursor-pointer transition-colors shrink-0">
              <UploadCloud className="w-3.5 h-3.5" />
              <span>{uploadingImages ? 'Uploading...' : '+ Upload Photos'}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  uploadFiles(e.target.files);
                  e.target.value = '';
                }}
                disabled={uploadingImages || images.length >= MAX_SECTION_IMAGES}
                className="hidden"
              />
            </label>
          </div>

          {images.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  className="rounded-xl overflow-hidden border border-slate-700/80 bg-slate-950/70 flex flex-col"
                >
                  <div className="relative aspect-video bg-slate-900">
                    <img src={img.url} alt={img.caption || `Photo ${idx + 1}`} className="w-full h-full object-cover" />
                    <div className="absolute top-1.5 left-1.5 flex items-center gap-1">
                      {idx === 0 ? (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 text-[10px] font-extrabold">
                          Cover
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => makePrimaryImage(idx)}
                          className="px-1.5 py-0.5 rounded-md bg-black/75 text-amber-300 hover:bg-black text-[10px] font-bold inline-flex items-center gap-0.5"
                          title="Set as first image"
                        >
                          <Star className="w-2.5 h-2.5" />
                          <span>Cover</span>
                        </button>
                      )}
                    </div>
                    <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveImage(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded-md bg-black/75 text-white disabled:opacity-30 hover:bg-black"
                        title="Move left"
                      >
                        <ArrowLeft className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, 1)}
                        disabled={idx === images.length - 1}
                        className="p-1 rounded-md bg-black/75 text-white disabled:opacity-30 hover:bg-black"
                        title="Move right"
                      >
                        <ArrowRight className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1 rounded-md bg-rose-600/90 text-white hover:bg-rose-500"
                        title="Remove image"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={img.caption}
                    onChange={(e) => {
                      const val = e.target.value;
                      setImages((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, caption: val } : item))
                      );
                    }}
                    placeholder={`Caption for photo #${idx + 1} (optional)`}
                    className="w-full px-3 py-2 bg-slate-950 border-t border-slate-800 text-white text-[11px] focus:outline-none focus:border-emerald-500 placeholder-slate-500"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 rounded-xl border border-dashed border-slate-700/80 bg-slate-950/40 text-center">
              <ImageIcon className="w-6 h-6 text-slate-500 mx-auto mb-1" />
              <p className="text-[11px] text-slate-400">
                Drop photos here or click &ldquo;+ Upload Photos&rdquo; to showcase work, products, or gallery items
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 pt-2 border-t border-slate-800/80">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploadingImages || !title.trim()}
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg transition-all active:scale-95 disabled:opacity-50"
          >
            {saving ? 'Saving...' : isEditing ? 'Update Section' : 'Save Section'}
          </button>
        </div>
      </form>
    </div>
  );
}
