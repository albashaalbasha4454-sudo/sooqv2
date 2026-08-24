/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * AI Visual Studio & Image Generator / Editor Component
 * Powered by Gemini 3 series image generation (gemini-3.1-flash-image)
 */

import React, { useState, useRef } from 'react';
import {
  Sparkles,
  Image as ImageIcon,
  Wand2,
  Download,
  Copy,
  Check,
  RefreshCw,
  Upload,
  Layers,
  Ratio,
  Maximize2,
  Sliders,
  PlusCircle,
  Eye,
  Trash2,
  BookOpen,
  Megaphone,
  Palette,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BusinessPage } from '../types';
import { sound } from '../utils/sound';

interface AIImageStudioProps {
  selectedPage?: BusinessPage;
  onUseInPost?: (imageUrl: string, suggestedCaption: string) => void;
}

export const AIImageStudio: React.FC<AIImageStudioProps> = ({ selectedPage, onUseInPost }) => {
  const { state, triggerConfetti } = useApp();
  const [activeTab, setActiveTab] = useState<'create' | 'edit'>('create');

  // Generation State
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '9:16' | '4:3' | '3:4'>('1:1');
  const [imageSize, setImageSize] = useState<'512px' | '1K' | '2K' | '4K'>('1K');
  const [selectedStyle, setSelectedStyle] = useState<string>('book_cover');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [commentary, setCommentary] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Edit State
  const [editPrompt, setEditPrompt] = useState('');
  const [inputImage, setInputImage] = useState<string | null>(null);
  const [inputImageMime, setInputImageMime] = useState<string>('image/png');
  const [isEditing, setIsEditing] = useState(false);

  // Generation History
  const [history, setHistory] = useState<Array<{ id: string; url: string; prompt: string; date: string }>>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Style Presets
  const stylePresets = [
    {
      id: 'book_cover',
      label: 'غلاف كتاب فاخر',
      icon: BookOpen,
      suffix: 'in high-end luxury editorial book cover style, elegant gold and warm olive tones, pristine typography aesthetic, 8k render, masterpiece',
      defaultPrompt: 'غلاف كتاب ملهم عن بناء العادات الذرية والإنتاجية مع تفاصيل ذهبية راقية وخلفية ورقية دافئة',
    },
    {
      id: 'ad_creative',
      label: 'إعلان تسويقي جذاب',
      icon: Megaphone,
      suffix: 'modern high-converting social media advertisement visual, vibrant balanced lighting, clean product showcase, cinematic depth of field',
      defaultPrompt: 'إعلان احترافي مذهل لباقة كتب رواد الأعمال مع علامة خصم خاصة وألوان مبهجة وإضاءة استوديو',
    },
    {
      id: 'minimalist_vector',
      label: 'فيكتور وهندسة هادئة',
      icon: Palette,
      suffix: 'minimalist flat vector illustration, calm earth tones, warm cream background, clean lines, organic geometry, sophisticated',
      defaultPrompt: 'رسم توضيحي هادئ لفنجان قهوة وكتاب مفتوح ونباتات مورقة على طاولة خشبية دافئة',
    },
    {
      id: 'social_banner',
      label: 'بنر سوشيال ميديا',
      icon: Layers,
      suffix: 'premium header banner design, spacious composition for text overlay, cinematic lighting, professional branding layout',
      defaultPrompt: 'بنر ترويجي فخم لصفحة سوق الكتاب مع خلفية مكتبة خشبية عريقة وإضاءة دافئة',
    },
  ];

  // Quick Prompt Starters for current page
  const pageStarters = selectedPage
    ? [
        `غلاف بصري مميز لصفحة «${selectedPage.nameAr || selectedPage.name}» يعبر عن ${selectedPage.taglineAr || 'التميز والمعرفة'}`,
        `بوستر إعلاني جذاب لخصومات وعروض خاصة بمناسبة بداية الشهر لـ ${selectedPage.nameAr || selectedPage.name}`,
        `اقتباس بصري فخم مع رسم توضيحي لكتاب مفتوح وأشعة نور ذهبية دافئة`,
        `سلايد كاروسيل غلافي يلفت الانتباه: "أهم 5 كتب غيرت مجرى التاريخ"`,
      ]
    : [
        'غلاف كتاب راقٍ بخلفية دافئة وأوراق زيتونية وتفاصيل نحاسية لامعة',
        'مكتب عمل هادئ ومنظم مع حاسوب محمول ودفتر تخطيط وفنجان قهوة دافئ',
      ];

  // Handle Generate Image
  const handleGenerate = async (customPrompt?: string) => {
    const textToUse = customPrompt || prompt;
    if (!textToUse.trim()) return;

    setIsGenerating(true);
    sound.playClick(state.settings.enableSounds);

    try {
      const selectedPreset = stylePresets.find((s) => s.id === selectedStyle);
      const fullPrompt = selectedPreset ? `${textToUse.trim()}. Style details: ${selectedPreset.suffix}` : textToUse.trim();

      const response = await fetch('/api/gemini/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: fullPrompt,
          aspectRatio,
          imageSize,
          pageName: selectedPage?.nameAr || selectedPage?.name || 'Yawmi Studio',
        }),
      });

      const data = await response.json();
      if (data.success && data.imageUrl) {
        setGeneratedImage(data.imageUrl);
        setCommentary(data.commentary || 'تم توليد الصورة بنجاح.');
        sound.playCompleteChord(state.settings.enableSounds);
        triggerConfetti();

        // Add to history
        setHistory((prev) => [
          {
            id: 'gen_' + Date.now(),
            url: data.imageUrl,
            prompt: textToUse,
            date: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
          },
          ...prev.slice(0, 11),
        ]);
      } else {
        alert('تعذر توليد الصورة: ' + (data.error || 'حدث خطأ غير متوقع'));
      }
    } catch (err: any) {
      console.error('Image generation error:', err);
      alert('حدث خطأ أثناء الاتصال بمحرك توليد الصور.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle Edit Image
  const handleEdit = async () => {
    if (!editPrompt.trim() || !inputImage) return;

    setIsEditing(true);
    sound.playClick(state.settings.enableSounds);

    try {
      const response = await fetch('/api/gemini/edit-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: editPrompt.trim(),
          inputImage,
          mimeType: inputImageMime,
          aspectRatio,
          pageName: selectedPage?.nameAr || selectedPage?.name || 'Yawmi Studio',
        }),
      });

      const data = await response.json();
      if (data.success && data.imageUrl) {
        setGeneratedImage(data.imageUrl);
        setCommentary(data.commentary || 'تم تطبيق التعديلات بنجاح.');
        sound.playCompleteChord(state.settings.enableSounds);
        triggerConfetti();

        // Add to history
        setHistory((prev) => [
          {
            id: 'edit_' + Date.now(),
            url: data.imageUrl,
            prompt: `[تعديل]: ${editPrompt}`,
            date: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
          },
          ...prev.slice(0, 11),
        ]);
      } else {
        alert('تعذر تعديل الصورة: ' + (data.error || 'حدث خطأ غير متوقع'));
      }
    } catch (err: any) {
      console.error('Image edit error:', err);
      alert('حدث خطأ أثناء تعديل الصورة.');
    } finally {
      setIsEditing(false);
    }
  };

  // Handle File Upload for Editing
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('يرجى اختيار ملف صورة صالح (PNG, JPEG, WebP)');
      return;
    }

    setInputImageMime(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      setInputImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Handle Download
  const handleDownload = () => {
    if (!generatedImage) return;
    const a = document.createElement('a');
    a.href = generatedImage;
    a.download = `yawmi-visual-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    sound.playCheck(state.settings.enableSounds);
  };

  // Handle Copy
  const handleCopy = () => {
    if (!generatedImage) return;
    navigator.clipboard.writeText(generatedImage);
    setCopied(true);
    sound.playCheck(state.settings.enableSounds);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[var(--olive-dark)] to-[var(--olive)] text-white flex items-center justify-center shadow-md shadow-[var(--olive)]/20">
              <Sparkles className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-[var(--ink)] font-serif-arabic">
                  استوديو الصور والمصمم المرئي (Visual Studio)
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--copper)]/15 text-[var(--copper-dark)] border border-[var(--copper)]/30 font-mono font-bold">
                  gemini-3.1-flash-image
                </span>
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                توليد وتعديل الصور الإعلانية وأغلفة الكتب والمنشورات الاحترافية عبر الأوامر النصية بدقة فائقة
              </p>
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center p-1 rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] self-start md:self-auto">
            <button
              onClick={() => setActiveTab('create')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'create'
                  ? 'bg-[var(--olive)] text-white shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Wand2 className="w-4 h-4" />
              <span>توليد صورة جديدة (Create)</span>
            </button>
            <button
              onClick={() => setActiveTab('edit')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'edit'
                  ? 'bg-[var(--olive)] text-white shadow-sm'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>تعديل صورة موجودة (Edit)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Prompt & Controls (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {activeTab === 'create' ? (
            /* Creation Controls */
            <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-sm space-y-5">
              {/* Prompt Input */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-2">
                    <Wand2 className="w-4 h-4 text-[var(--copper)]" />
                    <span>وصف الصورة المراد تصميمها (Prompt) *</span>
                  </label>
                  <span className="text-[11px] text-[var(--ink-muted)]">عربي أو إنجليزي</span>
                </div>
                <textarea
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="مثال: غلاف كتاب فاخر بعنوان «قوة العادات اليومية»، مع رسم توضيحي لنبتة تنمو بين صفحات كتاب مفتوح، إضاءة دافئة وزخارف نحاسية راقية..."
                  className="w-full p-4 rounded-2xl bg-[var(--paper)] border border-[var(--paper-border)] text-sm text-[var(--ink)] placeholder-[var(--ink-faint)] focus:outline-none focus:border-[var(--olive)] focus:ring-2 focus:ring-[var(--olive)]/15 transition-all resize-none"
                />
              </div>

              {/* Style Presets */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[var(--olive)]" />
                  <span>النمط الفني والجمالي (Artistic Style)</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {stylePresets.map((style) => {
                    const Icon = style.icon;
                    const isSelected = selectedStyle === style.id;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => {
                          setSelectedStyle(style.id);
                          if (!prompt) setPrompt(style.defaultPrompt);
                        }}
                        className={`p-3 rounded-2xl border text-start flex flex-col gap-1.5 transition-all ${
                          isSelected
                            ? 'bg-[var(--paper-2)] border-[var(--olive)] ring-2 ring-[var(--olive)]/20 shadow-xs'
                            : 'bg-[var(--paper)] border-[var(--paper-border)] hover:bg-[var(--paper-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Icon className={`w-4 h-4 ${isSelected ? 'text-[var(--olive)]' : 'text-[var(--ink-muted)]'}`} />
                          {isSelected && <Check className="w-3.5 h-3.5 text-[var(--olive)]" />}
                        </div>
                        <span className="text-xs font-bold text-[var(--ink)]">{style.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Aspect Ratio & Resolution Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {/* Aspect Ratio */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-2">
                    <Ratio className="w-4 h-4 text-[var(--copper)]" />
                    <span>أبعاد الصورة (Aspect Ratio)</span>
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: '1:1', label: '1:1 مربع (Post)' },
                      { id: '16:9', label: '16:9 عريض (Banner)' },
                      { id: '9:16', label: '9:16 طولي (Story/Reel)' },
                      { id: '4:3', label: '4:3 كلاسيكي' },
                      { id: '3:4', label: '3:4 عمودي' },
                    ].map((ar) => (
                      <button
                        key={ar.id}
                        type="button"
                        onClick={() => setAspectRatio(ar.id as any)}
                        className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all text-center ${
                          aspectRatio === ar.id
                            ? 'bg-[var(--olive)] border-[var(--olive-dark)] text-white shadow-xs'
                            : 'bg-[var(--paper)] border-[var(--paper-border)] text-[var(--ink-muted)] hover:bg-[var(--paper-2)]'
                        }`}
                      >
                        {ar.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Resolution */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-2">
                    <Maximize2 className="w-4 h-4 text-[var(--olive)]" />
                    <span>دقة التوليد (Resolution)</span>
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: '1K', label: '1K عالية الوضوح (HD)' },
                      { id: '2K', label: '2K فائقة الدقة (QHD)' },
                      { id: '4K', label: '4K طباعة واستوديو' },
                      { id: '512px', label: '512px معاينة سريعة' },
                    ].map((sz) => (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() => setImageSize(sz.id as any)}
                        className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all text-center ${
                          imageSize === sz.id
                            ? 'bg-[var(--olive)] border-[var(--olive-dark)] text-white shadow-xs'
                            : 'bg-[var(--paper)] border-[var(--paper-border)] text-[var(--ink-muted)] hover:bg-[var(--paper-2)]'
                        }`}
                      >
                        {sz.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Page Custom Starters */}
              <div className="space-y-2 pt-2 border-t border-[var(--paper-border)]">
                <label className="text-xs font-bold text-[var(--ink-muted)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--copper)]" />
                  <span>اقتراحات سريعة لصفحة «{selectedPage?.nameAr || 'المشروع'}»:</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {pageStarters.map((starter, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPrompt(starter)}
                      className="text-[11px] px-3 py-1.5 rounded-xl bg-[var(--paper-2)] hover:bg-[var(--paper-border)] text-[var(--ink)] border border-[var(--paper-border)] transition-colors text-start"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Action */}
              <button
                type="button"
                onClick={() => handleGenerate()}
                disabled={isGenerating || !prompt.trim()}
                className="w-full flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[var(--olive-dark)] to-[var(--olive)] hover:opacity-95 text-white text-sm font-bold shadow-lg shadow-[var(--olive)]/20 transition-all active:scale-98 disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>جارٍ توليد التصميم عبر Gemini 3.1 Flash Image...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5 text-amber-300" />
                    <span>توليد الصورة الآن بالذكاء الاصطناعي 🎨</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            /* Editing Controls */
            <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-sm space-y-5">
              {/* Image Uploader */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[var(--copper)]" />
                  <span>1. رفع الصورة المراد تعديلها (Input Image) *</span>
                </label>

                {inputImage ? (
                  <div className="relative rounded-2xl overflow-hidden border border-[var(--paper-border)] bg-[var(--paper-2)] p-2">
                    <img
                      src={inputImage}
                      alt="Input Preview"
                      referrerPolicy="no-referrer"
                      className="max-h-60 w-full object-contain rounded-xl"
                    />
                    <button
                      onClick={() => setInputImage(null)}
                      className="absolute top-4 left-4 p-2 rounded-xl bg-black/60 hover:bg-black/80 text-white text-xs font-bold flex items-center gap-1 shadow"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>تغيير الصورة</span>
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-[var(--paper-border)] hover:border-[var(--olive)] rounded-2xl p-8 text-center cursor-pointer bg-[var(--paper)] hover:bg-[var(--paper-2)] transition-colors space-y-2"
                  >
                    <div className="w-12 h-12 rounded-full bg-[var(--paper-2)] mx-auto flex items-center justify-center text-[var(--copper)]">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[var(--ink)]">انقر لرفع صورة من جهازك أو اسحبها هنا</p>
                      <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">PNG, JPG, WebP حتى 10MB</p>
                    </div>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {/* Edit Instruction Prompt */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[var(--ink)] flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[var(--olive)]" />
                  <span>2. تعليمات التعديل والتنقيح (Edit Prompt) *</span>
                </label>
                <textarea
                  rows={3}
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  placeholder="مثال: أضف كتاباً مفتوحاً بلون ذهبي في الزاوية اليمنى، واجعل الإضاءة أكثر دفئاً وأضف عبارة «عرض حصري 40%» بخط عربي جميل..."
                  className="w-full p-4 rounded-2xl bg-[var(--paper)] border border-[var(--paper-border)] text-sm text-[var(--ink)] placeholder-[var(--ink-faint)] focus:outline-none focus:border-[var(--olive)] focus:ring-2 focus:ring-[var(--olive)]/15 transition-all resize-none"
                />
              </div>

              {/* Quick Edit Suggestions */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-[var(--ink-muted)]">أفكار تعديل سريعة:</label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'غيّر لون الخلفية إلى درجات ورقية دافئة مع لمسات زيتونية',
                    'أضف شريط ترويجي «الأكثر مبيعاً» في أعلى اليمين',
                    'حسّن تباين الألوان وجودة الإضاءة واجعلها سينمائية',
                    'أضف شعار وتفاصيل ذهبية فاخرة',
                  ].map((tip, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setEditPrompt(tip)}
                      className="text-[11px] px-3 py-1.5 rounded-xl bg-[var(--paper-2)] hover:bg-[var(--paper-border)] text-[var(--ink)] border border-[var(--paper-border)] transition-colors text-start"
                    >
                      {tip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Edit */}
              <button
                type="button"
                onClick={handleEdit}
                disabled={isEditing || !inputImage || !editPrompt.trim()}
                className="w-full flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[var(--olive-dark)] to-[var(--olive)] hover:opacity-95 text-white text-sm font-bold shadow-lg shadow-[var(--olive)]/20 transition-all active:scale-98 disabled:opacity-50"
              >
                {isEditing ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>جارٍ تطبيق التعديلات البصرية بالذكاء الاصطناعي...</span>
                  </>
                ) : (
                  <>
                    <Sliders className="w-5 h-5 text-amber-300" />
                    <span>تطبيق التعديلات الآن 🎨</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Live Output & Export Options (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[var(--ink)] flex items-center gap-2 font-serif-arabic">
                <Eye className="w-4 h-4 text-[var(--olive)]" />
                <span>معاينة النتيجة (Live Output)</span>
              </h3>
              {generatedImage && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/30 font-bold">
                  جاهز للتصدير
                </span>
              )}
            </div>

            {/* Visual Canvas Box */}
            <div className="relative min-h-[320px] rounded-2xl bg-[var(--paper-2)] border border-[var(--paper-border)] flex items-center justify-center overflow-hidden p-2">
              {isGenerating || isEditing ? (
                <div className="text-center p-6 space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-[var(--olive)]/15 border border-[var(--olive)]/30 mx-auto flex items-center justify-center text-[var(--olive)] animate-pulse">
                    <Sparkles className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[var(--ink)]">جارٍ معالجة وتوليد الصورة بدقة عالية...</p>
                    <p className="text-[11px] text-[var(--ink-muted)] mt-1">يتم دمج التوجيهات الفنية والأبعاد المحددة</p>
                  </div>
                </div>
              ) : generatedImage ? (
                <img
                  src={generatedImage}
                  alt="AI Generated Artwork"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto max-h-[420px] object-contain rounded-xl shadow-md animate-fade-in"
                />
              ) : (
                <div className="text-center p-8 space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-[var(--paper)] border border-[var(--paper-border)] mx-auto flex items-center justify-center text-[var(--ink-faint)]">
                    <ImageIcon className="w-7 h-7" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[var(--ink)]">لم يتم توليد صورة بعد</p>
                    <p className="text-[11px] text-[var(--ink-muted)] mt-1">
                      اكتب الأمر واضغط على زر التوليد لمعاينة النتيجة وتنزيلها
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Commentary / Status */}
            {commentary && (
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed bg-[var(--paper)] p-3 rounded-xl border border-[var(--paper-border)]">
                {commentary}
              </p>
            )}

            {/* Actions for generated image */}
            {generatedImage && (
              <div className="space-y-2 pt-2 border-t border-[var(--paper-border)]">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleDownload}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white text-xs font-bold shadow transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>تحميل الصورة (PNG)</span>
                  </button>

                  <button
                    onClick={handleCopy}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[var(--paper-2)] hover:bg-[var(--paper-border)] text-[var(--ink)] border border-[var(--paper-border)] text-xs font-bold transition-all"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'تم النسخ' : 'نسخ الرابط'}</span>
                  </button>
                </div>

                {onUseInPost && (
                  <button
                    onClick={() => onUseInPost(generatedImage, prompt || editPrompt)}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[var(--copper-dark)] to-[var(--copper)] hover:opacity-95 text-white text-xs font-bold shadow transition-all"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>استخدام في صانع المنشورات الجديد ➔</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Creation History */}
          {history.length > 0 && (
            <div className="p-5 rounded-3xl bg-[var(--paper-card)] border border-[var(--paper-border)] shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-[var(--ink)] flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-[var(--copper)]" />
                <span>سجل التصاميم المولدة في هذه الجلسة ({history.length})</span>
              </h4>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setGeneratedImage(item.url);
                      sound.playClick(state.settings.enableSounds);
                    }}
                    className="group relative aspect-square rounded-xl overflow-hidden border border-[var(--paper-border)] bg-[var(--paper-2)] cursor-pointer hover:border-[var(--olive)] transition-all shadow-xs hover:scale-102"
                  >
                    <img
                      src={item.url}
                      alt={item.prompt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-1">
                      <span className="text-[9px] text-white font-bold text-center line-clamp-2">
                        {item.prompt}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
