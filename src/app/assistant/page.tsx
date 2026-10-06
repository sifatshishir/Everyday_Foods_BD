'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { Bot, Send, User, Search, Globe, ExternalLink, Video, Youtube } from 'lucide-react';

interface SearchResultLink {
  title: string;
  url: string;
  snippet?: string;
}

interface VideoResult {
  title: string;
  url: string;
}

interface ChatMessage {
  sender: 'user' | 'assistant';
  text: string;
  links?: SearchResultLink[];
  videos?: VideoResult[];
}

export default function AIAssistantPage() {
  const { lang } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'assistant',
      text: lang === 'bn'
        ? 'শুভ দিন! আমি আপনার এআই খাদ্য সহকারী। বাংলাদেশের যেকোনো খাবার, পুষ্টি, রান্নার প্রণালী বা বাজার বাজেট সম্পর্কে যেকোনো প্রশ্ন করতে পারেন।'
        : 'Hello! I am your AI Food Assistant. Ask me anything about Bangladeshi food, nutrition, recipes, or market budget.'
    }
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const samplePrompts = [
    { en: 'How are you?', bn: 'কেমন আছেন?' },
    { en: 'Is broiler chicken okay for regular family eating?', bn: 'ব্রয়লার মুরগি কি পরিবারে নিয়মিত খাওয়া যাবে?' },
    { en: 'Which fish is best for a family of 4?', bn: '৪ জনের পরিবারের জন্য কোন মাছটা সবচেয়ে সাশ্রয়ী?' },
    { en: 'How to feed 4 people within ৳5,000 budget?', bn: '৳৫,০০০ বাজেটে ৪ জনের পরিবারকে কীভাবে খাওয়াব?' }
  ];

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const newMsg: ChatMessage = { sender: 'user', text: query };
    setMessages((prev) => [...prev, newMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, lang })
      });

      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            sender: 'assistant',
            text: data.answer,
            links: data.links || [],
            videos: data.videos || []
          }
        ]);
      } else {
        throw new Error('API failed');
      }
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: lang === 'bn'
            ? `প্রোটিন (ডিম/মাছ/মুরগি/ডাল), ফাইবার (সবজি/শাক) ও শর্করার (ভাত/রুটি) সঠিক ভারসাম্য বজায় রাখা স্বাস্থ্যকর। স্থানীয় বাজারে মরশুমি তাজা দেশি খাবার সবসময় বেশি পুষ্টিকর ও দামে সাশ্রয়ী।`
            : `Maintaining a healthy ratio between protein, vegetable fiber, and carbs is key. Local seasonal Bangladeshi ingredients offer maximum nutrition at low prices.`
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 px-4 sm:px-6 lg:px-8 pt-6 max-w-4xl mx-auto pb-12 flex flex-col h-[calc(100vh-120px)]">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-soft flex items-center justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold">
            <Search className="w-3.5 h-3.5" />
            <span>AI Food Assistant / এআই খাদ্য সহকারী</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
            Live Web Search & AI Assistant
          </h1>
        </div>
        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full flex items-center gap-1">
          <Globe className="w-3 h-3" /> Live Results & Links
        </span>
      </div>

      {/* Chat Transcript Area */}
      <div className="flex-1 bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-soft overflow-y-auto space-y-4">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex gap-3 max-w-2xl ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                m.sender === 'user'
                  ? 'bg-brand-600 text-white'
                  : 'bg-emerald-600 text-white'
              }`}
            >
              {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-brand-600 text-white font-medium rounded-tr-none'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none space-y-3'
              }`}
            >
              {/* Full Text Message */}
              <p className="whitespace-pre-line leading-relaxed">{m.text}</p>

              {/* Web Links / Source References */}
              {m.links && m.links.length > 0 && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    🌐 Related Web Results & Sources:
                  </span>
                  <div className="flex flex-col gap-1">
                    {m.links.map((link, lIdx) => (
                      <a
                        key={lIdx}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline bg-white dark:bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 w-fit"
                      >
                        <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate max-w-xs">{link.title}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* YouTube Video Link Suggestions */}
              {m.videos && m.videos.length > 0 && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                  {m.videos.map((vid, vIdx) => (
                    <a
                      key={vIdx}
                      href={vid.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 font-bold text-xs border border-rose-200 dark:border-rose-900 hover:bg-rose-100 transition-colors"
                    >
                      <Youtube className="w-4 h-4 text-rose-600 fill-rose-600" />
                      <span>{vid.title}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 max-w-2xl">
            <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-500 rounded-tl-none flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce delay-100" />
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-bounce delay-200" />
              <span className="text-xs font-semibold text-slate-600">Searching web & videos...</span>
            </div>
          </div>
        )}
      </div>

      {/* Suggested Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {samplePrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(lang === 'bn' ? p.bn : p.en)}
            className="px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-brand-50 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 whitespace-nowrap transition-colors"
          >
            💡 {lang === 'bn' ? p.bn : p.en}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={lang === 'bn' ? 'যেকোনো প্রশ্ন টাইপ করুন...' : 'Type your question here...'}
          className="flex-1 px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-semibold focus:outline-none focus:border-brand-600 shadow-xs"
        />
        <button
          type="submit"
          className="px-5 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-2xl shadow-xs transition-colors flex items-center justify-center gap-1.5"
        >
          <span>Search</span>
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
