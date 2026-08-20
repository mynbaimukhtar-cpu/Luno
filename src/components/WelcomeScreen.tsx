import React, { useState } from "react";
import {
  Sparkles,
  Globe2,
  Code2,
  Image as ImageIcon,
  Presentation,
  Video,
  Wand2,
  Terminal,
  FileText,
  Utensils,
  GraduationCap,
  ArrowUpRight,
  Flame,
} from "lucide-react";

interface WelcomeScreenProps {
  onSelectPrompt: (promptText: string) => void;
  onOpenImageStudio: () => void;
  onOpenPresentationStudio: () => void;
  onOpenVideoStudio: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onSelectPrompt,
  onOpenImageStudio,
  onOpenPresentationStudio,
  onOpenVideoStudio,
}) => {
  const [activeLangTab, setActiveLangTab] = useState<"all" | "kk" | "ru" | "en">("all");

  const starterCategories = [
    {
      id: "code",
      icon: <Code2 className="w-4 h-4 text-indigo-500" />,
      title: "Help me create a website",
      descKk: "React пен Tailwind арқылы заманауи сайт жасау",
      descRu: "Создать современный сайт на React и Tailwind",
      descEn: "Build a responsive modern web application",
      prompt: "Маған React, Tailwind CSS және TypeScript қолданып заманауи лендинг сайт құруға көмектес.",
      badge: "Coding",
    },
    {
      id: "prompt",
      icon: <Wand2 className="w-4 h-4 text-pink-500" />,
      title: "Create a professional prompt for an image",
      descKk: "Midjourney/Imagen үшін жоғары деңгейлі сурет промпты",
      descRu: "Профессиональный промпт для фотореалистичного арта",
      descEn: "High-detail cinematic visual generation prompt",
      prompt: "Create a photorealistic, cinematic prompt for an AI image generator: A futuristic nomad in high-tech cyber armor riding across a neon canyon at golden hour, 8k resolution, shot on 35mm lens.",
      badge: "Prompt Craft",
    },
    {
      id: "learn",
      icon: <GraduationCap className="w-4 h-4 text-emerald-500" />,
      title: "Help me learn English",
      descKk: "Ағылшын тілін күнделікті сөйлесу арқылы үйрену",
      descRu: "Практика английского языка для повседневного общения",
      descEn: "Interactive English conversation practice",
      prompt: "Сәлем LUNO! Маған ағылшын тілін үйренуге көмектес. Қазір деңгейім B1, күнделікті 5 жаңа сөз бен диалог мысалдарын құрып берші.",
      badge: "Learning",
    },
    {
      id: "error",
      icon: <Terminal className="w-4 h-4 text-amber-500" />,
      title: "Explain this error",
      descKk: "Кодтағы қатені түсіндіріп, нақты шешімін көрсет",
      descRu: "Диагностировать ошибку и дать пошаговое исправление",
      descEn: "Debug and fix technical errors step-by-step",
      prompt: "Кодымда мына қате шығып тұр: 'TypeError: Cannot read properties of undefined (reading map)'. Себебі неде және қалай толық жөндеймін?",
      badge: "Debugging",
    },
    {
      id: "recipe",
      icon: <Utensils className="w-4 h-4 text-rose-500" />,
      title: "Give me a recipe",
      descKk: "Қолда бар өнімдерден 20 минуттық дәмді тағам",
      descRu: "Вкусный и быстрый рецепт из простых ингредиентов",
      descEn: "Quick delicious recipe with step-by-step instructions",
      prompt: "Үйде тауық еті, картоп, сәбіз және кілегей бар. 25 минутта жасалатын керемет дәмді кешкі ас мәзірін ұсыншы.",
      badge: "Culinary",
    },
    {
      id: "homework",
      icon: <FileText className="w-4 h-4 text-cyan-500" />,
      title: "Help me with my homework",
      descKk: "Математика, физика немесе эссе құрылымын түсіндір",
      descRu: "Помощь с задачами, проектами и структурой эссе",
      descEn: "Clear conceptual explanations and structuring",
      prompt: "Маған кванттық физиканың негізгі түсініктерін қарапайым мысалдармен және түсінікті тілмен түсіндіріп берші.",
      badge: "Study",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12 flex flex-col items-center justify-center min-h-full">
      {/* Brand Hero */}
      <div className="text-center space-y-3 mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6B35]/10 border border-[#FF6B35]/20 text-[#FF6B35] text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Multilingual AI Assistant • Fast & Intelligent</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#1A1A1A] dark:text-[#F7F7F5]">
          <span className="bg-gradient-to-r from-[#FF6B35] via-[#FF8C42] to-[#FFA07A] bg-clip-text text-transparent">
            LUNO
          </span>
        </h1>

        <p className="text-base sm:text-lg text-[#7A7A75] dark:text-[#A0A09A] font-medium max-w-lg mx-auto">
          Your intelligent multilingual assistant
        </p>

        {/* Multilingual welcoming greetings */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs text-[#7A7A75] dark:text-[#A0A09A]">
          <span className="flex items-center gap-1 font-medium text-[#1A1A1A] dark:text-[#F7F7F5]">
            <Globe2 className="w-3.5 h-3.5 text-[#FF6B35]" />
            Сәлем!
          </span>
          <span>•</span>
          <span>Привет!</span>
          <span>•</span>
          <span>Hello!</span>
          <span>•</span>
          <span>Merhaba!</span>
          <span>•</span>
          <span>你好!</span>
          <span>•</span>
          <span>مرحباً!</span>
        </div>
      </div>

      {/* Feature Studio Quick Triggers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full mb-8">
        <button
          onClick={onOpenImageStudio}
          className="group text-left p-4 rounded-2xl bg-white dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] hover:border-[#FF6B35]/50 transition-all hover:shadow-xs"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 rounded-xl bg-[#FF6B35]/10 flex items-center justify-center text-[#FF6B35]">
              <ImageIcon className="w-4 h-4" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#FF6B35] opacity-0 group-hover:opacity-100 transition" />
          </div>
          <h3 className="text-sm font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">Image Studio</h3>
          <p className="text-xs text-[#7A7A75] dark:text-[#A0A09A] mt-1">
            Generate stunning artwork, logos & thumbnails in 1:1, 16:9, 9:16
          </p>
        </button>

        <button
          onClick={onOpenPresentationStudio}
          className="group text-left p-4 rounded-2xl bg-white dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] hover:border-emerald-500/50 transition-all hover:shadow-xs"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Presentation className="w-4 h-4" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-emerald-500 opacity-0 group-hover:opacity-100 transition" />
          </div>
          <h3 className="text-sm font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">Slide Deck (PPTX)</h3>
          <p className="text-xs text-[#7A7A75] dark:text-[#A0A09A] mt-1">
            Generate professional presentations and download real .pptx files
          </p>
        </button>

        <button
          onClick={onOpenVideoStudio}
          className="group text-left p-4 rounded-2xl bg-white dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] hover:border-amber-500/50 transition-all hover:shadow-xs"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Video className="w-4 h-4" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-amber-500 opacity-0 group-hover:opacity-100 transition" />
          </div>
          <h3 className="text-sm font-bold text-[#1A1A1A] dark:text-[#F7F7F5]">Video Storyboard</h3>
          <p className="text-xs text-[#7A7A75] dark:text-[#A0A09A] mt-1">
            Full scene-by-scene script, visual prompts, voiceover & music plan
          </p>
        </button>
      </div>

      {/* Suggested Starter Prompts Grid */}
      <div className="w-full">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5] uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-[#FF6B35]" />
            <span>Suggested Starters</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {starterCategories.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelectPrompt(item.prompt)}
              className="text-left p-3.5 rounded-xl bg-white dark:bg-[#1C1C1A] border border-[#ECECE8] dark:border-[#2E2E2A] hover:border-[#FF6B35] transition-all group flex flex-col justify-between hover:shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="p-1.5 rounded-lg bg-[#F7F7F5] dark:bg-[#232320]">
                    {item.icon}
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#F7F7F5] dark:bg-[#232320] text-[#7A7A75] dark:text-[#A0A09A]">
                    {item.badge}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-[#1A1A1A] dark:text-[#F7F7F5] group-hover:text-[#FF6B35] transition line-clamp-1">
                  {item.title}
                </h4>
                <p className="text-[11px] text-[#7A7A75] dark:text-[#A0A09A] mt-1 line-clamp-2">
                  {item.descKk}
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-[#ECECE8] dark:border-[#2E2E2A] flex items-center justify-between text-[10px] text-[#FF6B35] font-medium">
                <span>Start conversation</span>
                <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
