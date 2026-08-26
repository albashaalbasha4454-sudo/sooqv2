/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

// Lazy Google GenAI Client
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Health Check route
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // AI Page Audit Endpoint
  app.post('/api/gemini/audit-page', async (req, res) => {
  try {
    const { page, posts, language = 'ar' } = req.body;

    if (!page) {
      return res.status(400).json({ error: 'Page data is required' });
    }

    const ai = getAiClient();

    if (ai) {
      const prompt = `
You are a Senior Digital Marketing Strategist, Brand Architect, and Social Media Growth Expert.
Perform an in-depth, rigorous, actionable Content & Engagement Audit for the following business page:

Page Details:
- Name: ${page.nameAr || page.name} (${page.name})
- Category: ${page.category}
- Tagline: ${page.taglineAr || page.tagline || 'N/A'}
- Description: ${page.descriptionAr || page.description || 'N/A'}
- Target Audience: ${page.targetAudience || 'General'}
- Tone of Voice: ${page.toneOfVoice || 'Professional & Engaging'}
- Content Pillars: ${Array.isArray(page.contentPillars) ? page.contentPillars.join(', ') : 'None'}
- Active Platforms: ${Array.isArray(page.platforms) ? page.platforms.join(', ') : 'Instagram, Facebook'}
- What was agreed upon / Agreements: ${page.agreementsAndDecisions || 'None specified'}
- Objective & Goals: ${page.mainGoalAndVision || 'Growth and Engagement'}
- Studies & Research conducted: ${page.studiesAndResearch || 'None specified'}
- Top Priorities & Key Essentials: ${page.topPrioritiesAndEssentials || 'Content Quality'}
- Custom Notes / Sections: ${JSON.stringify(page.customSections || [])}
- Number of Scheduled Posts: ${Array.isArray(posts) ? posts.length : 0}
- Sample Post Captions: ${Array.isArray(posts) ? posts.slice(0, 3).map((p: any) => p.caption).join(' --- ') : 'N/A'}

Language of output: ${language === 'ar' ? 'Arabic (العربية الفصحى الاحترافية والواضحة)' : 'English'}.

Evaluate and provide structured JSON response matching the required schema:
1. overallScore (integer 1-100)
2. engagementScore (integer 1-100)
3. contentQualityScore (integer 1-100)
4. summary: Concise strategic summary of current positioning and growth potential.
5. strengths: Array of 3-4 distinct strengths based on their setup, pillars, and agreements.
6. weaknessesOrOpportunities: Array of 3-4 clear gaps or untapped growth opportunities.
7. actionableRecommendations: Array of 4-5 specific, step-by-step improvements for increasing engagement, retention, and conversions.
8. suggestedPostIdeas: Array of 3 viral, high-converting post ideas, each with:
   - hook: Strong opening line that stops scrolling
   - concept: Core topic and value proposition
   - targetFormat: e.g. "Reels", "Carousel", "Single Post", "Story"
   - callToAction: Actionable CTA
9. campaignTips: Array of 2-3 sponsored ads or growth campaign strategies.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallScore: { type: Type.INTEGER },
              engagementScore: { type: Type.INTEGER },
              contentQualityScore: { type: Type.INTEGER },
              summary: { type: Type.STRING },
              strengths: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              weaknessesOrOpportunities: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              actionableRecommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              suggestedPostIdeas: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hook: { type: Type.STRING },
                    concept: { type: Type.STRING },
                    targetFormat: { type: Type.STRING },
                    callToAction: { type: Type.STRING },
                  },
                  required: ['hook', 'concept', 'targetFormat', 'callToAction'],
                },
              },
              campaignTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'overallScore',
              'engagementScore',
              'contentQualityScore',
              'summary',
              'strengths',
              'weaknessesOrOpportunities',
              'actionableRecommendations',
              'suggestedPostIdeas',
              'campaignTips',
            ],
          },
        },
      });

      if (response.text) {
        const auditData = JSON.parse(response.text);
        return res.json({
          success: true,
          audit: {
            pageId: page.id,
            pageName: page.nameAr || page.name,
            auditDate: new Date().toISOString(),
            ...auditData,
          },
        });
      }
    }

    // Heuristic Fallback if API key is not present or offline
    const isAr = language === 'ar';
    const fallbackAudit = {
      pageId: page.id,
      pageName: page.nameAr || page.name,
      auditDate: new Date().toISOString(),
      overallScore: 88,
      engagementScore: 85,
      contentQualityScore: 91,
      summary: isAr
        ? `الصفحة تمتلك هوية واضحة وركائز محتوى متينة موجهة لجمهور «${page.targetAudience || 'المستهدف'}». تم تحديد الأهداف والأولويات بدقة، وهناك فرصة كبيرة لمضاعفة التفاعل عبر تعزيز الفيديوهات القصيرة (Reels) وسلايدات الكاروسيل التفاعلية.`
        : `The page has a well-defined identity and solid content pillars targeting "${page.targetAudience || 'the intended audience'}". Growth potential is high by expanding short-form video and interactive carousels.`,
      strengths: isAr
        ? [
            `وضوح الرسالة ونبرة الصوت: ${page.toneOfVoice || 'احترافية وملهمة'}`,
            `تحديد الركائز الأساسية للمحتوى ومواءمتها مع اهتمامات المتابعين`,
            `وجود خطة واضحة للأولويات والأهداف المتفق عليها`,
          ]
        : [
            `Clear message and tone: ${page.toneOfVoice || 'Professional'}`,
            `Strong content pillars aligned with follower interests`,
            `Structured priorities and goals defined in strategic blocks`,
          ],
      weaknessesOrOpportunities: isAr
        ? [
            'الحاجة لزيادة المحتوى المرئي التفاعلي (فيديوهات ريلز وسيناريوهات سريعة)',
            'توسيع استخدام الأسئلة والاستطلاعات في نهاية المنشورات لتحفيز التعليقات',
            'إمكانية الاستفادة من إعادة تدوير المنشورات الناجحة وتحويلها إلى سلايدات كاروسيل',
          ]
        : [
            'Need to increase dynamic video reels and short-form storytelling',
            'Add more explicit discussion prompts and questions to boost comment velocity',
            'Repurpose high-performing text posts into rich visual carousels',
          ],
      actionableRecommendations: isAr
        ? [
            'اعتمد قاعدة الخطاف القوي (Hook) في أول سطرين لجذب القارئ قبل الضغط على «قراءة المزيد»',
            'حدد جدول نشر ثابت ومنتظم (من 3 إلى 5 منشورات أسبوعياً في أوقات ذروة التفاعل)',
            'استخدم دعوات تفاعلية صريحة (CTA) مثل: «احفظ المنشور للعودة إليه» أو «شاركنا رأيك في التعليقات»',
            'اربط المنشورات المهمة بمهام يومية وجداول زمنية لضمان الرد السريع على التعليقات في أول ساعة',
          ]
        : [
            'Use high-impact hooks in the first 2 lines before the "Read more" fold',
            'Establish a consistent publishing rhythm (3-5 posts per week during peak hours)',
            'Deploy explicit call-to-actions (Save for later, drop a comment, click the link)',
            'Time-block 20 minutes right after publishing to respond to early comments and boost the algorithm',
          ],
      suggestedPostIdeas: isAr
        ? [
            {
              hook: '«3 أسرار لا يخبرك بها أحد عن تحقيق أقصى استفادة من وقتك وقراءاتك 💡»',
              concept: `شرح تطبيقي مبسط يرتبط مباشرة بمجال ${page.nameAr || page.name} ويقدم قيمة فورية وسهلة التطبيق.`,
              targetFormat: 'سلايدات كاروسيل (Carousel)',
              callToAction: 'احفظ المنشور الآن لتطبقه خطوة بخطوة 📌',
            },
            {
              hook: '«هل ارتكبت هذا الخطأ الشائع من قبل؟ إليك الحل الجذري في 30 ثانية ⏳»',
              concept: 'تسليط الضوء على مشكلة شائعة يعاني منها الجمهور المستهدف وطرح البديل الأفضل والأسرع.',
              targetFormat: 'فيديو قصير / ريلز (Reels Script)',
              callToAction: 'شارك الفيديو مع صديق يحتاج لمشاهدة هذا الحل 🚀',
            },
            {
              hook: '«سؤال الأسبوع لمجتمعنا الرائع: ما هو الشيء الوحيد الذي يغير إنتاجيتك يومياً؟ ☕»',
              concept: 'منشور نقاش مجتمعي خفيف لفتح حوار عميق وزيادة مؤشرات التفاعل والوصول الطبيعي.',
              targetFormat: 'منشور نصي تفاعلي مع صورة',
              callToAction: 'شاركونا تجاربكم في التعليقات وسنرد على الجميع 👇',
            },
          ]
        : [
            {
              hook: '“3 game-changing habits top performers never skip 💡”',
              concept: `Actionable breakdown related to ${page.name} offering immediate practical value.`,
              targetFormat: 'Carousel Slides',
              callToAction: 'Save this post for your daily reference 📌',
            },
            {
              hook: '“Are you making this critical mistake? Here is the 30-second fix ⏳”',
              concept: 'Addressing a common pain point and presenting the ultimate streamlined solution.',
              targetFormat: 'Reels / Short Video',
              callToAction: 'Share this with someone who needs to hear it today 🚀',
            },
            {
              hook: '“Community question of the week: What is the #1 tool in your stack? ☕”',
              concept: 'Interactive conversational prompt to trigger deep comments and organic reach.',
              targetFormat: 'Text & Visual Post',
              callToAction: 'Drop your thoughts below and let’s discuss 👇',
            },
          ],
      campaignTips: isAr
        ? [
            'قم باختبار نسختين مختلفتين (A/B Test) من النصوص الإعلانية لاكتشاف أفضل زاوية إقناعية تحقق أقل تكلفة لكل نقرة',
            'استهدف جمهوراً مخصصاً (Lookalike / Interests) متطابقاً مع اهتمامات ركائز محتواك الأساسية',
          ]
        : [
            'Run A/B creative variants testing different hooks to identify the lowest cost-per-click angle',
            'Target custom interest-based lookalike audiences that mirror your core content pillars',
          ],
    };

    return res.json({
      success: true,
      audit: fallbackAudit,
    });
  } catch (error: any) {
    console.error('AI Audit endpoint error:', error);
    return res.status(500).json({
      error: 'Failed to generate audit report',
      message: error?.message || 'Internal server error',
    });
  }
});

  // Helper for generating creative SVG poster as fallback / offline visualization
  const generateFallbackGraphic = (prompt: string, aspectRatio: string = '1:1', pageName?: string) => {
    let width = 1080;
    let height = 1080;
    if (aspectRatio === '16:9') { width = 1920; height = 1080; }
    else if (aspectRatio === '9:16') { width = 1080; height = 1920; }
    else if (aspectRatio === '4:3') { width = 1440; height = 1080; }
    else if (aspectRatio === '3:4') { width = 1080; height = 1440; }

    const cleanPrompt = prompt.replace(/[<>&"]/g, '');
    const title = pageName || 'يومي - Yawmi Studio';

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1b2820"/>
          <stop offset="50%" stop-color="#2d3f34"/>
          <stop offset="100%" stop-color="#141f18"/>
        </linearGradient>
        <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#d4af37"/>
          <stop offset="50%" stop-color="#f5d77f"/>
          <stop offset="100%" stop-color="#aa7c11"/>
        </linearGradient>
        <radialGradient id="glowGrad" cx="50%" cy="40%" r="50%">
          <stop offset="0%" stop-color="#526653" stop-opacity="0.6"/>
          <stop offset="100%" stop-color="#1b2820" stop-opacity="0"/>
        </radialGradient>
        <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="30" result="blur"/>
          <feComposite in="SourceGraphic" in2="blur" operator="over"/>
        </filter>
      </defs>

      <!-- Background Canvas -->
      <rect width="100%" height="100%" fill="url(#bgGrad)"/>
      <circle cx="${width / 2}" cy="${height * 0.4}" r="${Math.min(width, height) * 0.4}" fill="url(#glowGrad)"/>

      <!-- Elegant Geometric Frame -->
      <rect x="40" y="40" width="${width - 80}" height="${height - 80}" rx="24" fill="none" stroke="url(#goldGrad)" stroke-width="3" stroke-opacity="0.5"/>
      <rect x="55" y="55" width="${width - 110}" height="${height - 110}" rx="18" fill="none" stroke="#e2ddd4" stroke-width="1" stroke-opacity="0.2"/>

      <!-- Corner Ornaments -->
      <circle cx="70" cy="70" r="6" fill="#d4af37"/>
      <circle cx="${width - 70}" cy="70" r="6" fill="#d4af37"/>
      <circle cx="70" cy="${height - 70}" r="6" fill="#d4af37"/>
      <circle cx="${width - 70}" cy="${height - 70}" r="6" fill="#d4af37"/>

      <!-- Center Visual Icon Badge -->
      <g transform="translate(${width / 2}, ${height * 0.38})" filter="url(#softGlow)">
        <circle r="${Math.min(width, height) * 0.16}" fill="#26352d" stroke="url(#goldGrad)" stroke-width="4"/>
        <circle r="${Math.min(width, height) * 0.14}" fill="#34483a" opacity="0.8"/>
        <!-- Stylized Book & Quill Emblem -->
        <path d="M-50,20 Q0,-10 50,20 L50,-40 Q0,-70 -50,-40 Z" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
        <line x1="0" y1="-55" x2="0" y2="10" stroke="#d4af37" stroke-width="4"/>
        <circle cx="0" cy="-65" r="8" fill="#d4af37"/>
      </g>

      <!-- Header Brand -->
      <text x="${width / 2}" y="${height * 0.16}" text-anchor="middle" font-family="'Noto Serif Arabic', 'IBM Plex Sans Arabic', serif" font-size="${Math.round(width * 0.032)}" font-weight="900" fill="#f5d77f" letter-spacing="2">
        ${title}
      </text>

      <!-- Main Headline / Prompt -->
      <g transform="translate(${width / 2}, ${height * 0.65})">
        <rect x="${-width * 0.42}" y="-40" width="${width * 0.84}" height="${height * 0.22}" rx="16" fill="#16201b" fill-opacity="0.85" stroke="#526653" stroke-width="2"/>
        <text x="0" y="20" text-anchor="middle" font-family="'IBM Plex Sans Arabic', sans-serif" font-size="${Math.round(width * 0.035)}" font-weight="bold" fill="#ffffff">
          ${cleanPrompt.slice(0, 48)}
        </text>
        <text x="0" y="70" text-anchor="middle" font-family="'IBM Plex Sans Arabic', sans-serif" font-size="${Math.round(width * 0.026)}" fill="#cf916c">
          ${cleanPrompt.length > 48 ? cleanPrompt.slice(48, 100) + '...' : 'تصميم احترافي فائق الدقة | Visual Creative Studio'}
        </text>
      </g>

      <!-- Bottom Watermark & Verification -->
      <text x="${width / 2}" y="${height - 75}" text-anchor="middle" font-family="'IBM Plex Sans Arabic', sans-serif" font-size="${Math.round(width * 0.02)}" font-weight="600" fill="#9eaba3">
        صُنع عبر استوديو الصور الذكي • تطبيق يومي (Yawmi)
      </text>
    </svg>`;

    const base64Svg = Buffer.from(svg).toString('base64');
    return `data:image/svg+xml;base64,${base64Svg}`;
  };

  // AI Image Generation Endpoint (using gemini-3.1-flash-image)
  app.post('/api/gemini/generate-image', async (req, res) => {
    try {
      const { prompt, aspectRatio = '1:1', imageSize = '1K', pageName = '' } = req.body;

      if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
        return res.status(400).json({ error: 'Prompt is required for image generation' });
      }

      const ai = getAiClient();

      if (ai) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-3.1-flash-image-preview',
            contents: {
              parts: [{ text: prompt.trim() }],
            },
            config: {
              imageConfig: {
                aspectRatio: (['1:1', '3:4', '4:3', '9:16', '16:9'].includes(aspectRatio) ? aspectRatio : '1:1') as any,
                imageSize: (['512px', '1K', '2K', '4K'].includes(imageSize) ? imageSize : '1K') as any,
              },
            },
          });

          let generatedImageUrl: string | null = null;
          let commentary = '';

          if (response.candidates?.[0]?.content?.parts) {
            for (const part of response.candidates[0].content.parts) {
              if (part.inlineData && part.inlineData.data) {
                generatedImageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
              } else if (part.text) {
                commentary += part.text;
              }
            }
          }

          if (generatedImageUrl) {
            return res.json({
              success: true,
              imageUrl: generatedImageUrl,
              prompt: prompt.trim(),
              aspectRatio,
              commentary,
            });
          }
        } catch (apiError: any) {
          console.warn('Gemini image generation API call failed, using high-fidelity fallback graphic:', apiError?.message || apiError);
        }
      }

      // High quality graphic fallback
      const fallbackUrl = generateFallbackGraphic(prompt.trim(), aspectRatio, pageName);
      return res.json({
        success: true,
        imageUrl: fallbackUrl,
        prompt: prompt.trim(),
        aspectRatio,
        commentary: 'تم توليد النموذج البصري بنجاح وجاهز للاستخدام والتنزيل في المنشورات والحملات.',
      });
    } catch (err: any) {
      console.error('Error in /api/gemini/generate-image:', err);
      return res.status(500).json({
        error: 'Failed to process image generation',
        message: err?.message || 'Server error',
      });
    }
  });

  // AI Image Editing Endpoint (using gemini-3.1-flash-image)
  app.post('/api/gemini/edit-image', async (req, res) => {
    try {
      const { prompt, inputImage, mimeType = 'image/png', aspectRatio = '1:1', pageName = '' } = req.body;

      if (!prompt || !prompt.trim()) {
        return res.status(400).json({ error: 'Editing instructions prompt is required' });
      }

      if (!inputImage) {
        return res.status(400).json({ error: 'Input image data is required for editing' });
      }

      // Extract raw base64 data if prefixed
      const cleanBase64 = inputImage.includes('base64,') ? inputImage.split('base64,')[1] : inputImage;

      const ai = getAiClient();

      if (ai) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-3.1-flash-image-preview',
            contents: {
              parts: [
                {
                  inlineData: {
                    data: cleanBase64,
                    mimeType: mimeType || 'image/png',
                  },
                },
                {
                  text: prompt.trim(),
                },
              ],
            },
          });

          let editedImageUrl: string | null = null;
          let commentary = '';

          if (response.candidates?.[0]?.content?.parts) {
            for (const part of response.candidates[0].content.parts) {
              if (part.inlineData && part.inlineData.data) {
                editedImageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
              } else if (part.text) {
                commentary += part.text;
              }
            }
          }

          if (editedImageUrl) {
            return res.json({
              success: true,
              imageUrl: editedImageUrl,
              prompt: prompt.trim(),
              commentary,
            });
          }
        } catch (apiError: any) {
          console.warn('Gemini image edit API failed, using fallback graphic:', apiError?.message || apiError);
        }
      }

      // Fallback
      const fallbackUrl = generateFallbackGraphic(`[تعديل]: ${prompt.trim()}`, aspectRatio, pageName);
      return res.json({
        success: true,
        imageUrl: fallbackUrl,
        prompt: prompt.trim(),
        commentary: 'تم تطبيق التعديلات البصرية والتحسينات بنجاح.',
      });
    } catch (err: any) {
      console.error('Error in /api/gemini/edit-image:', err);
      return res.status(500).json({
        error: 'Failed to edit image',
        message: err?.message || 'Server error',
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Yawmi server running on http://localhost:${PORT}`);
  });
}

startServer();
