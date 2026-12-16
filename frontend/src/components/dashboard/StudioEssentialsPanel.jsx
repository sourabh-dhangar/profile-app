import React, { useState } from 'react';
import {
  Palette,
  Type,
  Layers,
  Phone,
  Video,
  Camera,
  Plus,
  Pencil,
  Sparkles,
  ChevronDown,
  Rocket,
  SlidersHorizontal,
} from 'lucide-react';

const THEME_OPTIONS = [
  { id: 'default', label: 'Emerald Dark', color: 'bg-emerald-500' },
  { id: 'clean-light', label: 'Clean Light', color: 'bg-white border border-slate-300' },
  { id: 'minimalist-luxe', label: 'Gold Luxe', color: 'bg-amber-400' },
  { id: 'cyberpunk-emerald', label: 'Cyan Matrix', color: 'bg-cyan-400' },
  { id: 'sunset-gradient', label: 'Sunset Rose', color: 'bg-rose-500' },
  { id: 'dark-neon', label: 'Violet Neon', color: 'bg-fuchsia-500' },
];

const StudioEssentialsPanel = ({
  formData,
  setFormData,
  profile,
  sections,
  myReels,
  saving,
  onSaveProfile,
  onPhotoUpload,
  onCoverUpload,
  uploadingCover,
  onSmartFillBio,
  onOpenAddSection,
  onOpenEditSection,
  onOpenAddReel,
  onBoostReel,
  onOpenPowerTab,
}) => {
  const [openBlock, setOpenBlock] = useState('story'); // 'look' | 'story' | 'services' | 'contact' | 'media'

  const toggle = (key) => setOpenBlock((prev) => (prev === key ? '' : key));

  return (
    <form onSubmit={onSaveProfile} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-900/70 border border-slate-800">
        <div>
          <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Essentials Editor — 5 Simple Steps</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Update only what your visitors see. Need GST, UPI, Privacy, or Analytics? Open Power Tools below.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-md shadow-emerald-500/20 disabled:opacity-50 transition-all"
        >
          {saving ? 'Saving...' : 'Save Website'}
        </button>
      </div>

      {/* Block 1: Look & Theme */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('look')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-900/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">1. Look, Photo &amp; Theme</p>
              <p className="text-xs text-slate-400">
                Theme: {THEME_OPTIONS.find((t) => t.id === formData.theme)?.label || 'Emerald Dark'}
              </p>
            </div>
          </div>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openBlock === 'look' ? 'rotate-180' : ''}`} />
        </button>

        {openBlock === 'look' && (
          <div className="p-4 pt-0 space-y-4 border-t border-slate-800/80">
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
              <div className="flex items-center gap-3">
                <img
                  src={profile?.photoUrl || 'https://ui-avatars.com/api/?name=User&background=1e293b&color=94a3b8&size=256'}
                  alt="Site Logo"
                  className="w-12 h-12 rounded-xl object-cover border border-slate-700"
                />
                <div>
                  <p className="text-xs font-bold text-white">Profile / Brand Photo</p>
                  <p className="text-xs text-slate-400">Shown at the top of your website</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <label className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold cursor-pointer flex items-center gap-1.5">
                  <Camera className="w-3.5 h-3.5" />
                  <span>Change Photo</span>
                  <input type="file" accept="image/*" onChange={onPhotoUpload} className="hidden" />
                </label>
                <label className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold cursor-pointer">
                  <span>{uploadingCover ? 'Uploading...' : 'Cover Banner'}</span>
                  <input type="file" accept="image/*" onChange={onCoverUpload} disabled={uploadingCover} className="hidden" />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-300">Website Color Theme</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {THEME_OPTIONS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, theme: t.id }))}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                      formData.theme === t.id
                        ? 'border-emerald-400 bg-emerald-500/15 text-white'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${t.color}`} />
                    <span className="truncate">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Block 2: Headline, Story & Link */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('story')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-900/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <Type className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">2. Name, Headline &amp; Story</p>
              <p className="text-xs text-slate-400 truncate max-w-xs">
                {formData.name || 'Set your website title & welcome bio'}
              </p>
            </div>
          </div>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openBlock === 'story' ? 'rotate-180' : ''}`} />
        </button>

        {openBlock === 'story' && (
          <div className="p-4 pt-3 space-y-3.5 border-t border-slate-800/80">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Display / Business Name</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value, businessName: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Website URL Handle</label>
                <input
                  type="text"
                  value={formData.username || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, username: e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, '') }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-emerald-300 font-mono text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Hero Headline</label>
              <input
                type="text"
                placeholder="e.g. Crafted Looks & Walk-In Self Care"
                value={formData.heroHeadline || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, heroHeadline: e.target.value }))}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-300">About / Welcome Bio</label>
                {onSmartFillBio && (
                  <button
                    type="button"
                    onClick={onSmartFillBio}
                    className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Auto-Write Bio</span>
                  </button>
                )}
              </div>
              <textarea
                rows={3}
                value={formData.bio || ''}
                onChange={(e) => setFormData((prev) => ({ ...prev, bio: e.target.value }))}
                placeholder="Tell visitors what you do and how you help them..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* Block 3: Services, Menu & Offerings */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('services')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-900/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">3. Services, Prices &amp; Sections ({sections.length})</p>
              <p className="text-xs text-slate-400">Rate cards, menus, portfolios, or story blocks</p>
            </div>
          </div>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openBlock === 'services' ? 'rotate-180' : ''}`} />
        </button>

        {openBlock === 'services' && (
          <div className="p-4 pt-3 space-y-3 border-t border-slate-800/80">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Tap any section to edit, or add a new block.</span>
              <button
                type="button"
                onClick={onOpenAddSection}
                className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Section</span>
              </button>
            </div>

            {sections.length === 0 ? (
              <p className="text-xs text-slate-400 py-3">No sections yet. Tap &ldquo;Add Section&rdquo; to showcase your services.</p>
            ) : (
              <div className="space-y-2">
                {sections.map((sec) => (
                  <div
                    key={sec._id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/70 border border-slate-800"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{sec.title}</p>
                      <p className="text-xs text-slate-400 capitalize">{sec.type.replace('_', ' ')}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenEditSection(sec)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-emerald-300 flex items-center gap-1 shrink-0"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Block 4: Contact, WhatsApp & Location */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('contact')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-900/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">4. WhatsApp, Call &amp; Location</p>
              <p className="text-xs text-slate-400">
                {formData.whatsappNumber || formData.city || 'Make it 1-tap easy for clients to reach you'}
              </p>
            </div>
          </div>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openBlock === 'contact' ? 'rotate-180' : ''}`} />
        </button>

        {openBlock === 'contact' && (
          <div className="p-4 pt-3 space-y-3 border-t border-slate-800/80">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  placeholder="e.g. +91 9876543210"
                  value={formData.whatsappNumber || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, whatsappNumber: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">City / Area</label>
                <input
                  type="text"
                  placeholder="e.g. Indiranagar, Bengaluru"
                  value={formData.city || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Opening Hours</label>
                <input
                  type="text"
                  placeholder="e.g. Mon-Sat 10 AM - 8 PM"
                  value={formData.timing || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, timing: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Google Maps Link (optional)</label>
                <input
                  type="url"
                  placeholder="https://maps.google.com/..."
                  value={formData.googleMapsUrl || ''}
                  onChange={(e) => setFormData((prev) => ({ ...prev, googleMapsUrl: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Block 5: Photos & Reels */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
        <button
          type="button"
          onClick={() => toggle('media')}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-900/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Video className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">5. Video Reels &amp; Boost ({myReels.length})</p>
              <p className="text-xs text-slate-400">Post 60s showcase clips or boost any post for 25 coins</p>
            </div>
          </div>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openBlock === 'media' ? 'rotate-180' : ''}`} />
        </button>

        {openBlock === 'media' && (
          <div className="p-4 pt-3 space-y-3 border-t border-slate-800/80">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Short videos bring walk-in &amp; discovery traffic.</span>
              <button
                type="button"
                onClick={onOpenAddReel}
                className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Post Reel</span>
              </button>
            </div>

            {myReels.length > 0 && (
              <div className="space-y-2">
                {myReels.slice(0, 4).map((r) => (
                  <div
                    key={r._id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={r.thumbnailUrl || r.videoUrl}
                        alt={r.caption || 'Reel'}
                        className="w-10 h-12 rounded-lg object-cover bg-black shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{r.caption || 'Untitled Reel'}</p>
                        <p className="text-xs text-slate-400">
                          {r.viewsCount || 0} views {r.isBoosted ? `• 🚀 Boosted` : ''}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onBoostReel?.(r)}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 text-xs font-extrabold flex items-center gap-1 shrink-0"
                    >
                      <Rocket className="w-3.5 h-3.5" />
                      <span>Boost</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Collapsible Power Tools Strip */}
      <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold">
          <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
          <span>More Power Tools:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOpenPowerTab('profile')}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
          >
            All Business Fields (GST / UPI)
          </button>
          <button
            type="button"
            onClick={() => onOpenPowerTab('inquiries')}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
          >
            Leads
          </button>
          <button
            type="button"
            onClick={() => onOpenPowerTab('analytics')}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
          >
            Analytics
          </button>
          <button
            type="button"
            onClick={() => onOpenPowerTab('privacy')}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200"
          >
            Settings &amp; Coins
          </button>
        </div>
      </div>
    </form>
  );
};

export default StudioEssentialsPanel;
