'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, Volume2, ChevronRight, Star, Heart, Play, 
  CheckCircle, XCircle, RotateCcw, Award, Clock, Users,
  GraduationCap, Sparkles, Menu, X, Home as HomeIcon, ArrowRight,
  Shuffle, Repeat, Eye, EyeOff, Lightbulb, BookMarked,
  Layers, MessageCircle, Headphones, PenTool
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { 
  hiraganaData, katakanaData, kanjiData, vocabularyData,
  getAllHiragana, getAllKatakana, getAllKanji, getAllVocabulary
} from '@/lib/japanese-data';

// Types
type KanaItem = {
  character: string;
  romanji: string;
  example?: string;
};

type KanjiItem = {
  character: string;
  meaning: string;
  onyomi: string;
  kunyomi: string;
  strokes: number;
  examples: string[];
};

type VocabItem = {
  japanese: string;
  romanji: string;
  english: string;
  category: string;
};

// Audio playback hook
const useAudio = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const speak = useCallback(async (text: string) => {
    try {
      setIsPlaying(true);
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) throw new Error('TTS failed');

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      if (audioRef.current) {
        audioRef.current.pause();
      }
      
      audioRef.current = new Audio(audioUrl);
      audioRef.current.onended = () => {
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl);
      };
      audioRef.current.onerror = () => {
        setIsPlaying(false);
      };
      
      await audioRef.current.play();
    } catch (error) {
      console.error('Audio error:', error);
      setIsPlaying(false);
    }
  }, []);

  return { speak, isPlaying };
};

// Progress tracking
const useProgress = () => {
  const [progress, setProgress] = useState(() => {
    // Lazy initialization from localStorage
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('japanese-progress');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // Invalid JSON, use default
        }
      }
    }
    return {
      hiragana: { learned: 0, total: 71 },
      katakana: { learned: 0, total: 71 },
      kanji: { learned: 0, total: 100 },
      vocabulary: { learned: 0, total: 150 },
      quizzes: { completed: 0, correct: 0 },
    };
  });

  const saveProgress = useCallback((newProgress: typeof progress) => {
    setProgress(newProgress);
    localStorage.setItem('japanese-progress', JSON.stringify(newProgress));
  }, []);

  return { progress, saveProgress };
};

// Navigation Component
const Navigation = ({ 
  activeSection, 
  setActiveSection,
  isMobileMenuOpen,
  setIsMobileMenuOpen
}: { 
  activeSection: string;
  setActiveSection: (s: string) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (v: boolean) => void;
}) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: HomeIcon },
    { id: 'hiragana', label: 'Hiragana', icon: BookOpen },
    { id: 'katakana', label: 'Katakana', icon: BookOpen },
    { id: 'kanji', label: 'Kanji', icon: PenTool },
    { id: 'vocabulary', label: 'Vocabulary', icon: BookMarked },
    { id: 'quiz', label: 'Quiz', icon: Award },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <motion.div 
              className="text-3xl"
              whileHover={{ rotate: 10, scale: 1.1 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              🎌
            </motion.div>
            <span className="text-xl font-bold bg-gradient-to-r from-rose-500 to-orange-500 bg-clip-text text-transparent">
              NihongoMaster
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <motion.button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                  activeSection === item.id
                    ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25'
                    : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </motion.button>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800"
          >
            <div className="px-4 py-3 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveSection(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full px-4 py-3 rounded-lg text-left font-medium flex items-center gap-3 ${
                    activeSection === item.id
                      ? 'bg-rose-500 text-white'
                      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// Hero Section
const HeroSection = ({ setActiveSection }: { setActiveSection: (s: string) => void }) => {
  const { progress } = useProgress();

  const features = [
    { icon: BookOpen, title: 'Hiragana & Katakana', desc: 'Master all 46 basic characters', color: 'from-pink-500 to-rose-500' },
    { icon: PenTool, title: 'Kanji', desc: 'Learn essential JLPT kanji', color: 'from-orange-500 to-amber-500' },
    { icon: MessageCircle, title: 'Vocabulary', desc: '150+ essential words', color: 'from-emerald-500 to-teal-500' },
    { icon: Headphones, title: 'Pronunciation', desc: 'Audio for every character', color: 'from-violet-500 to-purple-500' },
  ];

  return (
    <div className="min-h-screen pt-16">
      {/* Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50 dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 text-8xl animate-float">あ</div>
          <div className="absolute top-40 right-20 text-7xl animate-float-delayed">カ</div>
          <div className="absolute bottom-20 left-1/4 text-6xl animate-float">日</div>
          <div className="absolute bottom-40 right-1/3 text-8xl animate-float-delayed">本</div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 text-sm font-medium mb-6"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
            >
              <Sparkles className="w-4 h-4" />
              Start your Japanese journey today!
            </motion.div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6">
              <span className="text-zinc-900 dark:text-white">Master </span>
              <span className="bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 bg-clip-text text-transparent">
                Japanese
              </span>
            </h1>
            
            <p className="text-lg sm:text-xl text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto mb-8">
              Learn Hiragana, Katakana, Kanji, and essential vocabulary with interactive lessons, 
              audio pronunciation, and engaging quizzes.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <motion.button
                onClick={() => setActiveSection('hiragana')}
                className="px-8 py-4 bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-xl font-semibold text-lg shadow-lg shadow-rose-500/25 hover:shadow-xl hover:shadow-rose-500/30 transition-all flex items-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Play className="w-5 h-5" />
                Start Learning
              </motion.button>
              
              <motion.button
                onClick={() => setActiveSection('quiz')}
                className="px-8 py-4 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all border border-zinc-200 dark:border-zinc-700 flex items-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Award className="w-5 h-5" />
                Take a Quiz
              </motion.button>
            </div>
          </motion.div>

          {/* Progress Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            {[
              { label: 'Hiragana', value: progress.hiragana.learned, total: progress.hiragana.total, icon: 'あ' },
              { label: 'Katakana', value: progress.katakana.learned, total: progress.katakana.total, icon: 'ア' },
              { label: 'Kanji', value: progress.kanji.learned, total: progress.kanji.total, icon: '漢' },
              { label: 'Words', value: progress.vocabulary.learned, total: progress.vocabulary.total, icon: '語' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="bg-white/80 dark:bg-zinc-800/80 backdrop-blur-sm rounded-xl p-4 text-center"
              >
                <div className="text-3xl mb-2">{stat.icon}</div>
                <div className="text-2xl font-bold text-zinc-900 dark:text-white">
                  {stat.value}/{stat.total}
                </div>
                <div className="text-sm text-zinc-500 dark:text-zinc-400">{stat.label}</div>
                <Progress 
                  value={(stat.value / stat.total) * 100} 
                  className="h-1 mt-2"
                />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-10 text-zinc-900 dark:text-white">
          Everything you need to learn Japanese
        </h2>
        
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              whileHover={{ y: -5 }}
              className="bg-white dark:bg-zinc-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer border border-zinc-100 dark:border-zinc-700"
              onClick={() => {
                const section = feature.title.toLowerCase().includes('hiragana') ? 'hiragana' :
                               feature.title.toLowerCase().includes('kanji') ? 'kanji' :
                               feature.title.toLowerCase().includes('vocabulary') ? 'vocabulary' :
                               'katakana';
                setActiveSection(section);
              }}
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-zinc-500 dark:text-zinc-400">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Kana Card Component
const KanaCard = ({ 
  item, 
  onSpeak, 
  isPlaying,
  isLearned,
  onMarkLearned 
}: { 
  item: KanaItem;
  onSpeak: (text: string) => void;
  isPlaying: boolean;
  isLearned: boolean;
  onMarkLearned: () => void;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      className={`relative bg-white dark:bg-zinc-800 rounded-xl p-4 shadow-md hover:shadow-lg transition-all border-2 ${
        isLearned ? 'border-emerald-400' : 'border-zinc-100 dark:border-zinc-700'
      }`}
    >
      {isLearned && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
          <CheckCircle className="w-4 h-4 text-white" />
        </div>
      )}
      
      <div className="text-center">
        <div className="text-5xl sm:text-6xl font-medium text-zinc-900 dark:text-white mb-2">
          {item.character}
        </div>
        <div className="text-lg font-medium text-rose-500 mb-2">{item.romanji}</div>
        
        {item.example && (
          <div className="text-sm text-zinc-500 dark:text-zinc-400 mb-3">
            {item.example}
          </div>
        )}
        
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSpeak(item.character)}
            disabled={isPlaying}
            className="flex items-center gap-1"
          >
            <Volume2 className="w-4 h-4" />
            Listen
          </Button>
          <Button
            variant={isLearned ? "default" : "outline"}
            size="sm"
            onClick={onMarkLearned}
            className={isLearned ? "bg-emerald-500 hover:bg-emerald-600" : ""}
          >
            {isLearned ? 'Learned' : 'Mark'}
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

// Hiragana Section
const HiraganaSection = ({ progress, saveProgress }: { progress: any; saveProgress: (p: any) => void }) => {
  const { speak, isPlaying } = useAudio();
  const [learnedItems, setLearnedItems] = useState<Set<string>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('learned-hiragana');
      if (saved) {
        try {
          return new Set(JSON.parse(saved));
        } catch {
          // Invalid JSON
        }
      }
    }
    return new Set();
  });
  const [activeTab, setActiveTab] = useState('basic');

  const handleMarkLearned = (char: string) => {
    const newSet = new Set(learnedItems);
    if (newSet.has(char)) {
      newSet.delete(char);
    } else {
      newSet.add(char);
    }
    setLearnedItems(newSet);
    localStorage.setItem('learned-hiragana', JSON.stringify([...newSet]));
    saveProgress({
      ...progress,
      hiragana: { ...progress.hiragana, learned: newSet.size },
    });
  };

  const basicRows = ['vowels', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w', 'n_end'];
  const voicedRows = ['g', 'z', 'd', 'b', 'p'];
  const rowLabels: Record<string, string> = {
    vowels: 'Vowels (母音)', k: 'K (か行)', s: 'S (さ行)', t: 'T (た行)',
    n: 'N (な行)', h: 'H (は行)', m: 'M (ま行)', y: 'Y (や行)',
    r: 'R (ら行)', w: 'W (わ行)', n_end: 'N (ん)',
    g: 'G (が行)', z: 'Z (ざ行)', d: 'D (だ行)', b: 'B (ば行)', p: 'P (ぱ行)',
  };

  return (
    <div className="min-h-screen pt-20 pb-10 bg-gradient-to-b from-rose-50 to-white dark:from-zinc-900 dark:to-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 mb-4">
            <span className="text-4xl">あ</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-white mb-2">
            Hiragana (ひらがな)
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto">
            Hiragana is the basic Japanese phonetic script. It's used for native Japanese words and grammatical elements.
          </p>
          
          <div className="mt-4 flex items-center justify-center gap-4">
            <Badge variant="secondary" className="text-sm">
              {learnedItems.size} / {getAllHiragana().length} learned
            </Badge>
            <Progress 
              value={(learnedItems.size / getAllHiragana().length) * 100} 
              className="w-32 h-2"
            />
          </div>
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-3">
            <TabsTrigger value="basic">Basic</TabsTrigger>
            <TabsTrigger value="voiced">Voiced</TabsTrigger>
            <TabsTrigger value="combo">Combo</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="mt-6">
            {basicRows.map((row) => (
              <div key={row} className="mb-6">
                <h3 className="text-lg font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
                  {rowLabels[row]}
                </h3>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                  {hiraganaData[row as keyof typeof hiraganaData]?.map((item: KanaItem) => (
                    <KanaCard
                      key={item.character}
                      item={item}
                      onSpeak={speak}
                      isPlaying={isPlaying}
                      isLearned={learnedItems.has(item.character)}
                      onMarkLearned={() => handleMarkLearned(item.character)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="voiced" className="mt-6">
            {voicedRows.map((row) => (
              <div key={row} className="mb-6">
                <h3 className="text-lg font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
                  {rowLabels[row]} - Dakuten (濁点)
                </h3>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                  {hiraganaData[row as keyof typeof hiraganaData]?.map((item: KanaItem) => (
                    <KanaCard
                      key={item.character}
                      item={item}
                      onSpeak={speak}
                      isPlaying={isPlaying}
                      isLearned={learnedItems.has(item.character)}
                      onMarkLearned={() => handleMarkLearned(item.character)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="combo" className="mt-6">
            <h3 className="text-lg font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
              Combination Sounds (拗音)
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-11 gap-2">
              {hiraganaData.combinations.map((item: KanaItem) => (
                <KanaCard
                  key={item.character}
                  item={item}
                  onSpeak={speak}
                  isPlaying={isPlaying}
                  isLearned={learnedItems.has(item.character)}
                  onMarkLearned={() => handleMarkLearned(item.character)}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

// Katakana Section
const KatakanaSection = ({ progress, saveProgress }: { progress: any; saveProgress: (p: any) => void }) => {
  const { speak, isPlaying } = useAudio();
  const [learnedItems, setLearnedItems] = useState<Set<string>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('learned-katakana');
      if (saved) {
        try {
          return new Set(JSON.parse(saved));
        } catch {
          // Invalid JSON
        }
      }
    }
    return new Set();
  });
  const [activeTab, setActiveTab] = useState('basic');

  const handleMarkLearned = (char: string) => {
    const newSet = new Set(learnedItems);
    if (newSet.has(char)) {
      newSet.delete(char);
    } else {
      newSet.add(char);
    }
    setLearnedItems(newSet);
    localStorage.setItem('learned-katakana', JSON.stringify([...newSet]));
    saveProgress({
      ...progress,
      katakana: { ...progress.katakana, learned: newSet.size },
    });
  };

  const basicRows = ['vowels', 'k', 's', 't', 'n', 'h', 'm', 'y', 'r', 'w', 'n_end'];
  const voicedRows = ['g', 'z', 'd', 'b', 'p'];
  const rowLabels: Record<string, string> = {
    vowels: 'Vowels (母音)', k: 'K (カ行)', s: 'S (サ行)', t: 'T (タ行)',
    n: 'N (ナ行)', h: 'H (ハ行)', m: 'M (マ行)', y: 'Y (ヤ行)',
    r: 'R (ラ行)', w: 'W (ワ行)', n_end: 'N (ン)',
    g: 'G (ガ行)', z: 'Z (ザ行)', d: 'D (ダ行)', b: 'B (バ行)', p: 'P (パ行)',
  };

  return (
    <div className="min-h-screen pt-20 pb-10 bg-gradient-to-b from-orange-50 to-white dark:from-zinc-900 dark:to-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 mb-4">
            <span className="text-4xl">ア</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-white mb-2">
            Katakana (カタカナ)
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto">
            Katakana is used for foreign loanwords, names, and emphasis. Master these angular characters!
          </p>
          
          <div className="mt-4 flex items-center justify-center gap-4">
            <Badge variant="secondary" className="text-sm">
              {learnedItems.size} / {getAllKatakana().length} learned
            </Badge>
            <Progress 
              value={(learnedItems.size / getAllKatakana().length) * 100} 
              className="w-32 h-2"
            />
          </div>
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
            <TabsTrigger value="basic">Basic</TabsTrigger>
            <TabsTrigger value="voiced">Voiced</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="mt-6">
            {basicRows.map((row) => (
              <div key={row} className="mb-6">
                <h3 className="text-lg font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
                  {rowLabels[row]}
                </h3>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                  {katakanaData[row as keyof typeof katakanaData]?.map((item: KanaItem) => (
                    <KanaCard
                      key={item.character}
                      item={item}
                      onSpeak={speak}
                      isPlaying={isPlaying}
                      isLearned={learnedItems.has(item.character)}
                      onMarkLearned={() => handleMarkLearned(item.character)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="voiced" className="mt-6">
            {voicedRows.map((row) => (
              <div key={row} className="mb-6">
                <h3 className="text-lg font-semibold text-zinc-700 dark:text-zinc-300 mb-3">
                  {rowLabels[row]} - Dakuten (濁点)
                </h3>
                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                  {katakanaData[row as keyof typeof katakanaData]?.map((item: KanaItem) => (
                    <KanaCard
                      key={item.character}
                      item={item}
                      onSpeak={speak}
                      isPlaying={isPlaying}
                      isLearned={learnedItems.has(item.character)}
                      onMarkLearned={() => handleMarkLearned(item.character)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

// Kanji Card Component
const KanjiCard = ({ 
  item, 
  onSpeak, 
  isPlaying,
  isLearned,
  onMarkLearned 
}: { 
  item: KanjiItem;
  onSpeak: (text: string) => void;
  isPlaying: boolean;
  isLearned: boolean;
  onMarkLearned: () => void;
}) => {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      className={`relative bg-white dark:bg-zinc-800 rounded-xl shadow-md hover:shadow-lg transition-all border-2 ${
        isLearned ? 'border-emerald-400' : 'border-zinc-100 dark:border-zinc-700'
      }`}
    >
      {isLearned && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center z-10">
          <CheckCircle className="w-4 h-4 text-white" />
        </div>
      )}
      
      <div className="p-4">
        <div className="flex items-start justify-between">
          <div className="text-6xl font-medium text-zinc-900 dark:text-white mb-3">
            {item.character}
          </div>
          <Badge variant="outline" className="text-xs">
            {item.strokes} strokes
          </Badge>
        </div>
        
        <div className="text-sm font-medium text-zinc-900 dark:text-white mb-2">
          {item.meaning}
        </div>
        
        <div className="space-y-1 text-xs text-zinc-500 dark:text-zinc-400 mb-3">
          <div><span className="text-rose-500">音:</span> {item.onyomi}</div>
          <div><span className="text-orange-500">訓:</span> {item.kunyomi || '-'}</div>
        </div>

        <AnimatePresence>
          {showDetails && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-3"
            >
              <div className="text-xs text-zinc-600 dark:text-zinc-400 space-y-1 pt-2 border-t border-zinc-100 dark:border-zinc-700">
                <div className="font-medium text-zinc-700 dark:text-zinc-300 mb-1">Examples:</div>
                {item.examples.slice(0, 3).map((ex, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <span>•</span>
                    <span>{ex}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSpeak(item.character)}
            disabled={isPlaying}
            className="flex-1"
          >
            <Volume2 className="w-4 h-4 mr-1" />
            Listen
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowDetails(!showDetails)}
          >
            {showDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </Button>
          <Button
            variant={isLearned ? "default" : "outline"}
            size="sm"
            onClick={onMarkLearned}
            className={isLearned ? "bg-emerald-500 hover:bg-emerald-600" : ""}
          >
            <CheckCircle className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

// Kanji Section
const KanjiSection = ({ progress, saveProgress }: { progress: any; saveProgress: (p: any) => void }) => {
  const { speak, isPlaying } = useAudio();
  const [learnedItems, setLearnedItems] = useState<Set<string>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('learned-kanji');
      if (saved) {
        try {
          return new Set(JSON.parse(saved));
        } catch {
          // Invalid JSON
        }
      }
    }
    return new Set();
  });
  const [activeLevel, setActiveLevel] = useState('n5');
  const [searchQuery, setSearchQuery] = useState('');

  const handleMarkLearned = (char: string) => {
    const newSet = new Set(learnedItems);
    if (newSet.has(char)) {
      newSet.delete(char);
    } else {
      newSet.add(char);
    }
    setLearnedItems(newSet);
    localStorage.setItem('learned-kanji', JSON.stringify([...newSet]));
    saveProgress({
      ...progress,
      kanji: { ...progress.kanji, learned: newSet.size },
    });
  };

  const currentKanji = kanjiData[activeLevel as keyof typeof kanjiData] || [];
  const filteredKanji = currentKanji.filter((k) => 
    k.character.includes(searchQuery) ||
    k.meaning.toLowerCase().includes(searchQuery.toLowerCase()) ||
    k.onyomi.toLowerCase().includes(searchQuery.toLowerCase()) ||
    k.kunyomi.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const levels = [
    { id: 'n5', label: 'N5', desc: 'Basic', color: 'from-emerald-500 to-teal-500' },
    { id: 'n4', label: 'N4', desc: 'Elementary', color: 'from-sky-500 to-blue-500' },
    { id: 'n3', label: 'N3', desc: 'Intermediate', color: 'from-violet-500 to-purple-500' },
    { id: 'n2', label: 'N2', desc: 'Pre-Advanced', color: 'from-orange-500 to-amber-500' },
    { id: 'n1', label: 'N1', desc: 'Advanced', color: 'from-rose-500 to-pink-500' },
  ];

  return (
    <div className="min-h-screen pt-20 pb-10 bg-gradient-to-b from-amber-50 to-white dark:from-zinc-900 dark:to-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-500 mb-4">
            <span className="text-4xl">漢</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-white mb-2">
            Kanji (漢字)
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto">
            Learn Japanese characters with Chinese origin. Master meanings, readings, and stroke orders organized by JLPT levels.
          </p>
          
          <div className="mt-4 flex items-center justify-center gap-4">
            <Badge variant="secondary" className="text-sm">
              {learnedItems.size} / {getAllKanji().length} learned
            </Badge>
            <Progress 
              value={(learnedItems.size / getAllKanji().length) * 100} 
              className="w-32 h-2"
            />
          </div>
        </motion.div>

        {/* Search */}
        <div className="mb-6">
          <Input
            placeholder="Search kanji by character, meaning, or reading..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-md mx-auto"
          />
        </div>

        {/* Level Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {levels.map((level) => (
            <motion.button
              key={level.id}
              onClick={() => setActiveLevel(level.id)}
              className={`px-4 py-2 rounded-xl font-medium transition-all flex items-center gap-2 ${
                activeLevel === level.id
                  ? `bg-gradient-to-r ${level.color} text-white shadow-lg`
                  : 'bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700'
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="font-bold">{level.label}</span>
              <span className="text-xs opacity-80">{level.desc}</span>
            </motion.button>
          ))}
        </div>

        {/* Kanji Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filteredKanji.map((item) => (
            <KanjiCard
              key={item.character}
              item={item}
              onSpeak={speak}
              isPlaying={isPlaying}
              isLearned={learnedItems.has(item.character)}
              onMarkLearned={() => handleMarkLearned(item.character)}
            />
          ))}
        </div>

        {filteredKanji.length === 0 && (
          <div className="text-center py-10 text-zinc-500">
            No kanji found matching your search.
          </div>
        )}
      </div>
    </div>
  );
};

// Vocab Card Component
const VocabCard = ({ 
  item, 
  onSpeak, 
  isPlaying,
  isLearned,
  onMarkLearned 
}: { 
  item: VocabItem;
  onSpeak: (text: string) => void;
  isPlaying: boolean;
  isLearned: boolean;
  onMarkLearned: () => void;
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      className={`relative bg-white dark:bg-zinc-800 rounded-xl p-4 shadow-md hover:shadow-lg transition-all border-2 ${
        isLearned ? 'border-emerald-400' : 'border-zinc-100 dark:border-zinc-700'
      }`}
    >
      {isLearned && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
          <CheckCircle className="w-4 h-4 text-white" />
        </div>
      )}
      
      <div className="text-center">
        <div className="text-3xl font-medium text-zinc-900 dark:text-white mb-2">
          {item.japanese}
        </div>
        <div className="text-lg font-medium text-rose-500 mb-1">{item.romanji}</div>
        <div className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">
          {item.english}
        </div>
        <Badge variant="outline" className="text-xs mb-3">
          {item.category}
        </Badge>
        
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSpeak(item.japanese)}
            disabled={isPlaying}
            className="flex items-center gap-1"
          >
            <Volume2 className="w-4 h-4" />
            Listen
          </Button>
          <Button
            variant={isLearned ? "default" : "outline"}
            size="sm"
            onClick={onMarkLearned}
            className={isLearned ? "bg-emerald-500 hover:bg-emerald-600" : ""}
          >
            {isLearned ? 'Learned' : 'Mark'}
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

// Vocabulary Section
const VocabularySection = ({ progress, saveProgress }: { progress: any; saveProgress: (p: any) => void }) => {
  const { speak, isPlaying } = useAudio();
  const [learnedItems, setLearnedItems] = useState<Set<string>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('learned-vocabulary');
      if (saved) {
        try {
          return new Set(JSON.parse(saved));
        } catch {
          // Invalid JSON
        }
      }
    }
    return new Set();
  });
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const handleMarkLearned = (word: string) => {
    const newSet = new Set(learnedItems);
    if (newSet.has(word)) {
      newSet.delete(word);
    } else {
      newSet.add(word);
    }
    setLearnedItems(newSet);
    localStorage.setItem('learned-vocabulary', JSON.stringify([...newSet]));
    saveProgress({
      ...progress,
      vocabulary: { ...progress.vocabulary, learned: newSet.size },
    });
  };

  const categories = [
    { id: 'all', label: 'All', icon: Layers },
    { id: 'greetings', label: 'Greetings', icon: MessageCircle },
    { id: 'numbers', label: 'Numbers', icon: BookOpen },
    { id: 'time', label: 'Time', icon: Clock },
    { id: 'family', label: 'Family', icon: Users },
    { id: 'food', label: 'Food', icon: Heart },
    { id: 'colors', label: 'Colors', icon: Star },
    { id: 'animals', label: 'Animals', icon: Sparkles },
    { id: 'body', label: 'Body', icon: BookOpen },
    { id: 'places', label: 'Places', icon: HomeIcon },
    { id: 'verbs', label: 'Verbs', icon: Play },
    { id: 'adjectives', label: 'Adjectives', icon: Lightbulb },
    { id: 'phrases', label: 'Phrases', icon: MessageCircle },
  ];

  const allVocab = getAllVocabulary();
  const filteredVocab = activeCategory === 'all' 
    ? allVocab 
    : vocabularyData[activeCategory as keyof typeof vocabularyData] || [];
  
  const searchedVocab = filteredVocab.filter((v) =>
    v.japanese.includes(searchQuery) ||
    v.romanji.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.english.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen pt-20 pb-10 bg-gradient-to-b from-emerald-50 to-white dark:from-zinc-900 dark:to-zinc-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 mb-4">
            <BookMarked className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-white mb-2">
            Vocabulary (語彙)
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto">
            Build your Japanese vocabulary with essential words and phrases organized by categories.
          </p>
          
          <div className="mt-4 flex items-center justify-center gap-4">
            <Badge variant="secondary" className="text-sm">
              {learnedItems.size} / {allVocab.length} learned
            </Badge>
            <Progress 
              value={(learnedItems.size / allVocab.length) * 100} 
              className="w-32 h-2"
            />
          </div>
        </motion.div>

        {/* Search */}
        <div className="mb-6">
          <Input
            placeholder="Search vocabulary..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-md mx-auto"
          />
        </div>

        {/* Category Tabs */}
        <ScrollArea className="w-full mb-8">
          <div className="flex gap-2 pb-4 px-4 min-w-max justify-center flex-wrap">
            {categories.map((cat) => (
              <motion.button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-2 rounded-xl font-medium text-sm transition-all flex items-center gap-2 whitespace-nowrap ${
                  activeCategory === cat.id
                    ? 'bg-emerald-500 text-white shadow-lg'
                    : 'bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <cat.icon className="w-4 h-4" />
                {cat.label}
              </motion.button>
            ))}
          </div>
        </ScrollArea>

        {/* Vocab Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {searchedVocab.map((item, i) => (
            <VocabCard
              key={`${item.japanese}-${i}`}
              item={item}
              onSpeak={speak}
              isPlaying={isPlaying}
              isLearned={learnedItems.has(item.japanese)}
              onMarkLearned={() => handleMarkLearned(item.japanese)}
            />
          ))}
        </div>

        {searchedVocab.length === 0 && (
          <div className="text-center py-10 text-zinc-500">
            No vocabulary found matching your search.
          </div>
        )}
      </div>
    </div>
  );
};

// Quiz Section
const QuizSection = ({ progress, saveProgress }: { progress: any; saveProgress: (p: any) => void }) => {
  const { speak, isPlaying } = useAudio();
  const [quizType, setQuizType] = useState<'hiragana' | 'katakana' | 'kanji' | 'vocabulary' | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [questions, setQuestions] = useState<any[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizMode, setQuizMode] = useState<'multiple' | 'typing'>('multiple');

  const generateQuestions = useCallback((type: string) => {
    const questionCount = 10;
    let pool: any[] = [];

    switch (type) {
      case 'hiragana':
        pool = getAllHiragana();
        break;
      case 'katakana':
        pool = getAllKatakana();
        break;
      case 'kanji':
        pool = getAllKanji();
        break;
      case 'vocabulary':
        pool = getAllVocabulary();
        break;
    }

    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, questionCount);
    
    if (type === 'kanji') {
      return shuffled.map((item) => {
        const options = [...pool]
          .filter((i) => i.meaning !== item.meaning)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3)
          .map((i) => i.meaning);
        
        return {
          question: item.character,
          correctAnswer: item.meaning,
          options: [...options, item.meaning].sort(() => Math.random() - 0.5),
          speak: item.character,
        };
      });
    } else if (type === 'vocabulary') {
      return shuffled.map((item) => {
        const options = [...pool]
          .filter((i) => i.english !== item.english)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3)
          .map((i) => i.english);
        
        return {
          question: item.japanese,
          correctAnswer: item.english,
          options: [...options, item.english].sort(() => Math.random() - 0.5),
          speak: item.japanese,
          romanji: item.romanji,
        };
      });
    } else {
      return shuffled.map((item) => {
        const options = [...pool]
          .filter((i) => i.romanji !== item.romanji)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3)
          .map((i) => i.romanji);
        
        return {
          question: item.character,
          correctAnswer: item.romanji,
          options: [...options, item.romanji].sort(() => Math.random() - 0.5),
          speak: item.character,
        };
      });
    }
  }, []);

  const startQuiz = (type: 'hiragana' | 'katakana' | 'kanji' | 'vocabulary') => {
    setQuizType(type);
    setQuestions(generateQuestions(type));
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setQuizCompleted(false);
  };

  const handleAnswer = (answer: string) => {
    if (selectedAnswer) return;
    
    setSelectedAnswer(answer);
    setShowResult(true);
    
    if (answer === questions[currentQuestion].correctAnswer) {
      setScore(score + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQuestion + 1 >= questions.length) {
      setQuizCompleted(true);
      saveProgress({
        ...progress,
        quizzes: {
          completed: progress.quizzes.completed + 1,
          correct: progress.quizzes.correct + score,
        },
      });
    } else {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    }
  };

  const resetQuiz = () => {
    setQuizType(null);
    setQuestions([]);
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setQuizCompleted(false);
  };

  const quizOptions = [
    { 
      id: 'hiragana', 
      title: 'Hiragana Quiz', 
      desc: 'Test your hiragana reading skills', 
      icon: 'あ',
      color: 'from-rose-500 to-pink-500',
      questions: 71
    },
    { 
      id: 'katakana', 
      title: 'Katakana Quiz', 
      desc: 'Test your katakana reading skills', 
      icon: 'ア',
      color: 'from-orange-500 to-amber-500',
      questions: 71
    },
    { 
      id: 'kanji', 
      title: 'Kanji Quiz', 
      desc: 'Test your kanji knowledge', 
      icon: '漢',
      color: 'from-amber-500 to-yellow-500',
      questions: 100
    },
    { 
      id: 'vocabulary', 
      title: 'Vocabulary Quiz', 
      desc: 'Test your word knowledge', 
      icon: '語',
      color: 'from-emerald-500 to-teal-500',
      questions: 150
    },
  ];

  // Quiz Selection
  if (!quizType) {
    return (
      <div className="min-h-screen pt-20 pb-10 bg-gradient-to-b from-violet-50 to-white dark:from-zinc-900 dark:to-zinc-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 mb-4">
              <Award className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-white mb-2">
              Quiz Mode (クイズ)
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto">
              Test your knowledge with interactive quizzes. Choose a category to start!
            </p>
            
            <div className="mt-4 flex items-center justify-center gap-4">
              <Badge variant="secondary" className="text-sm">
                {progress.quizzes.completed} quizzes completed
              </Badge>
              <Badge variant="secondary" className="text-sm">
                {progress.quizzes.correct} correct answers
              </Badge>
            </div>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-6">
            {quizOptions.map((option, i) => (
              <motion.div
                key={option.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
                onClick={() => startQuiz(option.id as any)}
                className="bg-white dark:bg-zinc-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer border border-zinc-100 dark:border-zinc-700"
              >
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${option.color} flex items-center justify-center mb-4`}>
                  <span className="text-3xl">{option.icon}</span>
                </div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">
                  {option.title}
                </h3>
                <p className="text-zinc-500 dark:text-zinc-400 mb-4">
                  {option.desc}
                </p>
                <div className="flex items-center justify-between">
                  <Badge variant="outline">{option.questions} questions</Badge>
                  <ArrowRight className="w-5 h-5 text-zinc-400" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Quiz Completed
  if (quizCompleted) {
    const percentage = Math.round((score / questions.length) * 100);
    const getMessage = () => {
      if (percentage >= 90) return { text: 'Excellent! You\'re a master!', emoji: '🎉' };
      if (percentage >= 70) return { text: 'Great job! Keep practicing!', emoji: '👏' };
      if (percentage >= 50) return { text: 'Good effort! Room for improvement.', emoji: '💪' };
      return { text: 'Keep studying! You\'ll get better!', emoji: '📚' };
    };
    const message = getMessage();

    return (
      <div className="min-h-screen pt-20 pb-10 bg-gradient-to-b from-violet-50 to-white dark:from-zinc-900 dark:to-zinc-900 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md mx-auto text-center px-4"
        >
          <motion.div
            className="text-8xl mb-6"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            {message.emoji}
          </motion.div>
          
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-white mb-4">
            Quiz Complete!
          </h2>
          
          <p className="text-xl text-zinc-600 dark:text-zinc-400 mb-6">
            {message.text}
          </p>
          
          <div className="bg-white dark:bg-zinc-800 rounded-2xl p-6 shadow-lg mb-6">
            <div className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-500 to-purple-500 mb-2">
              {score} / {questions.length}
            </div>
            <div className="text-lg text-zinc-500">{percentage}% correct</div>
            <Progress value={percentage} className="h-3 mt-4" />
          </div>
          
          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={resetQuiz}
              className="flex-1"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Back
            </Button>
            <Button
              onClick={() => startQuiz(quizType)}
              className="flex-1 bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600"
            >
              <Repeat className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Quiz In Progress
  const currentQ = questions[currentQuestion];

  return (
    <div className="min-h-screen pt-20 pb-10 bg-gradient-to-b from-violet-50 to-white dark:from-zinc-900 dark:to-zinc-900">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Progress Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <Button variant="ghost" onClick={resetQuiz}>
              <X className="w-5 h-5" />
            </Button>
            <div className="text-sm text-zinc-500">
              Question {currentQuestion + 1} of {questions.length}
            </div>
            <Badge variant="secondary">Score: {score}</Badge>
          </div>
          <Progress value={((currentQuestion + 1) / questions.length) * 100} className="h-2" />
        </motion.div>

        {/* Question Card */}
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white dark:bg-zinc-800 rounded-2xl p-8 shadow-lg mb-6"
        >
          <div className="text-center mb-8">
            <motion.div
              className="text-7xl sm:text-8xl font-medium text-zinc-900 dark:text-white mb-4"
              whileHover={{ scale: 1.05 }}
            >
              {currentQ?.question}
            </motion.div>
            
            {currentQ?.romanji && (
              <div className="text-lg text-rose-500 mb-4">{currentQ.romanji}</div>
            )}
            
            <Button
              variant="outline"
              onClick={() => speak(currentQ?.speak || currentQ?.question)}
              disabled={isPlaying}
              className="mb-4"
            >
              <Volume2 className="w-5 h-5 mr-2" />
              Listen to pronunciation
            </Button>
            
            <p className="text-zinc-500 dark:text-zinc-400">
              What is the {quizType === 'kanji' ? 'meaning' : quizType === 'vocabulary' ? 'translation' : 'reading'}?
            </p>
          </div>

          {/* Options */}
          <div className="grid grid-cols-2 gap-4">
            {currentQ?.options?.map((option: string, i: number) => {
              const isCorrect = option === currentQ.correctAnswer;
              const isSelected = option === selectedAnswer;
              
              let buttonClass = 'bg-zinc-50 dark:bg-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-600';
              if (showResult) {
                if (isCorrect) {
                  buttonClass = 'bg-emerald-100 dark:bg-emerald-900/30 border-emerald-500 text-emerald-700 dark:text-emerald-300';
                } else if (isSelected && !isCorrect) {
                  buttonClass = 'bg-rose-100 dark:bg-rose-900/30 border-rose-500 text-rose-700 dark:text-rose-300';
                }
              }

              return (
                <motion.button
                  key={i}
                  onClick={() => handleAnswer(option)}
                  disabled={showResult}
                  className={`p-4 rounded-xl font-medium transition-all border-2 ${buttonClass} ${
                    isSelected ? 'ring-2 ring-offset-2 ring-violet-500' : ''
                  }`}
                  whileHover={!showResult ? { scale: 1.02 } : {}}
                  whileTap={!showResult ? { scale: 0.98 } : {}}
                >
                  <div className="flex items-center justify-center gap-2">
                    {showResult && isCorrect && <CheckCircle className="w-5 h-5 text-emerald-500" />}
                    {showResult && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-500" />}
                    <span>{option}</span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Next Button */}
        {showResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <Button
              onClick={nextQuestion}
              className="bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 px-8"
            >
              {currentQuestion + 1 >= questions.length ? 'See Results' : 'Next Question'}
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

// Footer Component
const Footer = () => {
  return (
    <footer className="bg-zinc-900 text-white py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🎌</span>
              <span className="text-xl font-bold">NihongoMaster</span>
            </div>
            <p className="text-zinc-400 text-sm">
              Your comprehensive platform for learning Japanese. Master Hiragana, Katakana, Kanji, and vocabulary with interactive lessons.
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Learning Resources</h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>• Complete Hiragana Chart</li>
              <li>• Complete Katakana Chart</li>
              <li>• JLPT Kanji by Level</li>
              <li>• Essential Vocabulary</li>
              <li>• Audio Pronunciation</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold mb-4">Features</h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li>• Interactive Learning</li>
              <li>• Progress Tracking</li>
              <li>• Quiz Mode</li>
              <li>• Audio Support</li>
              <li>• Mobile Friendly</li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-zinc-800 mt-8 pt-8 text-center text-sm text-zinc-500">
          <p>© 2024 NihongoMaster. Learn Japanese the smart way. 🇯🇵</p>
        </div>
      </div>
    </footer>
  );
};

// Main App Component
export default function Home() {
  const [activeSection, setActiveSection] = useState('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { progress, saveProgress } = useProgress();

  const renderSection = () => {
    switch (activeSection) {
      case 'hiragana':
        return <HiraganaSection progress={progress} saveProgress={saveProgress} />;
      case 'katakana':
        return <KatakanaSection progress={progress} saveProgress={saveProgress} />;
      case 'kanji':
        return <KanjiSection progress={progress} saveProgress={saveProgress} />;
      case 'vocabulary':
        return <VocabularySection progress={progress} saveProgress={saveProgress} />;
      case 'quiz':
        return <QuizSection progress={progress} saveProgress={saveProgress} />;
      default:
        return <HeroSection setActiveSection={setActiveSection} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-zinc-900">
      <Navigation 
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
      />
      
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderSection()}
          </motion.div>
        </AnimatePresence>
      </main>
      
      <Footer />
    </div>
  );
}
