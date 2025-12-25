
import React, { useState, useEffect, useMemo } from 'react';
import IdeaInput from './components/IdeaInput';
import IdeaMap from './components/IdeaMap';
import IdeaCard from './components/IdeaCard';
import IdeaTimeline from './components/IdeaTimeline';
import AIChatBot from './components/AIChatBot';
import { Idea, IdeaEcosystem, Connection, IdeaVersion } from './types';
import { analyzeIdea, synthesizeBusinessIdea, generateImageForIdea, generateBlueprint, generateGlobalInsights, upgradeIdeaContent } from './services/geminiService';
import { uploadEcosystem, downloadEcosystem, generateSyncId, connectCloudProvider } from './services/syncService';
import { UI_STRINGS } from './constants';

const INITIAL_ECOSYSTEM: IdeaEcosystem = {
  ideas: [
    {
      id: 'hist-0',
      type: 'besedilo',
      rawContent: 'Zasnova Iskre: AI orodje za osebno razširjanje idej v slovenskem jeziku, ki ne deluje kot avtor, ampak kot ojačevalec kreativnosti.',
      timestamp: Date.now() - 1000 * 60 * 60 * 24 * 30,
      analysis: {
        summary: 'Vizija Iskre',
        tags: ['Uvod', 'Slovenščina', 'Kreativnost'],
        sentiment: 'Pozitivno',
        themes: ['Vizija', 'Jezik'],
        expandedThoughts: ['Fokus na zasebnosti', 'Podpora za slovensko slovnico'],
        marketPath: [
          { title: 'Zasnova arhitekture', description: 'Definiranje osnovnih gradnikov sistema za osebno razširitev misli.' },
          { title: 'Integracija Gemini AI', description: 'Povezava z Googlovimi modeli za globoko semantično analizo v slovenščini.' }
        ]
      }
    },
    {
      id: 'hist-1',
      type: 'besedilo',
      rawContent: 'Razvoj sistema za vizualno mapiranje misli, ki uporablja D3.js za prikaz semantičnih povezav med abstraktnimi koncepti.',
      timestamp: Date.now() - 1000 * 60 * 60 * 24 * 25,
      analysis: {
        summary: 'D3 Vizualizacija',
        tags: ['UI', 'Vizualizacija', 'D3'],
        sentiment: 'Tehnično',
        themes: ['Tehnologija', 'Struktura'],
        expandedThoughts: ['Naravna razporeditev vozlišč', 'Interaktivni grafi'],
        marketPath: [
          { title: 'Izbira D3.js', description: 'Uporaba napredne knjižnice za dinamične vizualizacije podatkov.' },
          { title: 'Simulacija sil', description: 'Implementacija force-directed grafa za intuitivno navigacijo.' }
        ]
      }
    }
  ],
  connections: [
    { source: 'hist-1', target: 'hist-0', strength: 0.7, reason: 'Tehnična izvedba prvotne vizije' }
  ]
};

const App: React.FC = () => {
  const [ecosystem, setEcosystem] = useState<IdeaEcosystem>(() => {
    const saved = localStorage.getItem('iskra_ecosystem');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.ideas || parsed.ideas.length === 0) return { ...INITIAL_ECOSYSTEM, syncId: generateSyncId() };
        return parsed;
      } catch (e) {
        console.error("Poškodovani podatki.");
      }
    }
    return { ...INITIAL_ECOSYSTEM, syncId: generateSyncId() };
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState(UI_STRINGS.THINKING);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [showInsightsModal, setShowInsightsModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [globalInsights, setGlobalInsights] = useState('');
  const [syncInputKey, setSyncInputKey] = useState('');
  const [view, setView] = useState<'map' | 'list' | 'timeline'>('map');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Cloud Connections State
  const [cloudStatus, setCloudStatus] = useState<Record<string, { connected: boolean; lastSync?: number }>>({
    google: { connected: false },
    microsoft: { connected: false },
    android: { connected: false }
  });

  // Selection Logic
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIdeaIds, setSelectedIdeaIds] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<string>('newest');

  // Persistence Hook
  useEffect(() => {
    localStorage.setItem('iskra_ecosystem', JSON.stringify(ecosystem));
  }, [ecosystem]);

  const handleCloudSync = async () => {
    setIsSyncing(true);
    const result = await uploadEcosystem(ecosystem);
    if (result.success) {
      setEcosystem(prev => ({ ...prev, lastSyncedAt: Date.now() }));
      alert(UI_STRINGS.SYNC_SUCCESS);
    } else {
      alert(result.error || UI_STRINGS.SYNC_ERROR);
    }
    setIsSyncing(false);
  };

  const handleGenerateInsights = async () => {
    if (ecosystem.ideas.length === 0) return;
    setIsLoading(true);
    setLoadingText(UI_STRINGS.ANALYZE);
    try {
      const insights = await generateGlobalInsights(ecosystem);
      setGlobalInsights(insights);
      setShowInsightsModal(true);
    } catch (error) {
      console.error("Globalna analiza ni uspela:", error);
      alert("Napaka pri generiranju vpogledov.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleProviderConnect = async (provider: 'google' | 'microsoft' | 'android') => {
    setIsSyncing(true);
    try {
      const result = await connectCloudProvider(provider);
      if (result.success) {
        setCloudStatus(prev => ({
          ...prev,
          [provider]: { connected: true, lastSync: result.lastSync }
        }));
      }
    } catch (e) {
      alert("Povezava ni uspela.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDownloadFromCloud = async () => {
    if (!syncInputKey.trim()) return;
    setIsSyncing(true);
    const result = await downloadEcosystem(syncInputKey);
    if (result.success && result.ecosystem) {
      setEcosystem(result.ecosystem);
      setShowSyncModal(false);
    } else {
      alert(result.error || UI_STRINGS.SYNC_ERROR);
    }
    setIsSyncing(false);
  };

  const toggleSelectIdea = (id: string) => {
    const newSet = new Set(selectedIdeaIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIdeaIds(newSet);
  };

  const handleSynthesize = async () => {
    if (selectedIdeaIds.size < 2) return;
    setIsLoading(true);
    setLoadingText(UI_STRINGS.THINKING);
    const ideasToSynthesize = ecosystem.ideas.filter(i => selectedIdeaIds.has(i.id));
    
    try {
      const businessResult = await synthesizeBusinessIdea(ideasToSynthesize);
      const newProductId = 'prod-' + Date.now();
      const newProductIdea: Idea = {
        id: newProductId,
        type: 'produkt',
        rawContent: `Avtomatska sinteza na podlagi ${ideasToSynthesize.length} vaših misli.`,
        businessData: businessResult,
        sourceIdeaIds: Array.from(selectedIdeaIds),
        timestamp: Date.now(),
        analysis: {
          summary: businessResult.productName,
          tags: ['sinteza', 'posel', 'nova-priloznost'],
          sentiment: 'Vizijonarsko',
          themes: ['Strategija', 'Prihodnost'],
          expandedThoughts: [businessResult.valueProposition]
        }
      };

      const synthesisConnections: Connection[] = Array.from(selectedIdeaIds).map((sourceId: string): Connection => ({
        source: newProductId,
        target: sourceId,
        strength: 0.8,
        reason: 'Ključna komponenta produkta'
      }));

      setEcosystem(prev => ({
        ideas: [newProductIdea, ...prev.ideas],
        connections: [...prev.connections, ...synthesisConnections]
      }));

      setIsSelectionMode(false);
      setSelectedIdeaIds(new Set());
      setSelectedId(newProductId);
      setView('list');
    } catch (error) {
      console.error("Sinteza ni uspela:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSynthesizeSingle = async (id: string) => {
    setIsLoading(true);
    setLoadingText("Generiram poslovni načrt...");
    const idea = ecosystem.ideas.find(i => i.id === id);
    if (!idea) return;

    try {
      const businessResult = await synthesizeBusinessIdea([idea]);
      setEcosystem(prev => ({
        ...prev,
        ideas: prev.ideas.map(i => i.id === id ? { 
          ...i, 
          businessData: businessResult,
          analysis: {
            ...i.analysis!,
            summary: businessResult.productName
          }
        } : i)
      }));
    } catch (error) {
      console.error("Generiranje poslovnega načrta ni uspelo:", error);
      alert("Napaka pri pripravi poslovnega načrta.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddIdea = async (content: string, type: 'besedilo' | 'slika' | 'glas' | 'produkt' = 'besedilo') => {
    setIsLoading(true);
    setLoadingText(UI_STRINGS.THINKING);
    const newIdea: Idea = {
      id: 'idea-' + Date.now(),
      type: type as any,
      rawContent: content,
      timestamp: Date.now(),
      versions: []
    };

    try {
      const result = await analyzeIdea(newIdea, ecosystem);
      const enrichedIdea: Idea = { ...newIdea, analysis: result.analysis };
      const newConnections: Connection[] = result.newConnections.map(conn => ({
        source: enrichedIdea.id,
        target: conn.target,
        strength: conn.strength,
        reason: conn.reason,
      }));
      
      setEcosystem(prev => ({
        ideas: [enrichedIdea, ...prev.ideas],
        connections: [...prev.connections, ...newConnections],
      }));
    } catch (error) {
      setEcosystem(prev => ({ ...prev, ideas: [newIdea, ...prev.ideas] }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpgradeIdea = async (id: string, focusPoint: string) => {
    const idea = ecosystem.ideas.find(i => i.id === id);
    if (!idea) return;

    setIsLoading(true);
    setLoadingText("Nadgrajujem vsebino...");
    try {
      const upgradedContent = await upgradeIdeaContent(idea.rawContent, focusPoint);
      await handleUpdateIdea(id, upgradedContent);
    } catch (error) {
      console.error("Nadgradnja ni uspela:", error);
      alert("Napaka pri AI nadgradnji.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateIdea = async (id: string, newContent: string) => {
    setIsLoading(true);
    setLoadingText(UI_STRINGS.THINKING);
    const ideaToUpdate = ecosystem.ideas.find(i => i.id === id);
    if (!ideaToUpdate) {
        setIsLoading(false);
        return;
    }

    const currentVersion: IdeaVersion = {
      content: ideaToUpdate.rawContent,
      timestamp: ideaToUpdate.timestamp
    };
    
    const updatedVersions = [currentVersion, ...(ideaToUpdate.versions || [])].slice(0, 10);
    const updatedRawIdea: Idea = { 
      ...ideaToUpdate, 
      rawContent: newContent, 
      timestamp: Date.now(),
      versions: updatedVersions
    };
    
    try {
      const filteredConnections = ecosystem.connections.filter(c => c.source !== id && c.target !== id);
      const result = await analyzeIdea(updatedRawIdea, { ...ecosystem, connections: filteredConnections });
      const enrichedIdea: Idea = { ...updatedRawIdea, analysis: result.analysis };
      const newConnections: Connection[] = result.newConnections.map(conn => ({
        source: enrichedIdea.id,
        target: conn.target,
        strength: conn.strength,
        reason: conn.reason,
      }));
      setEcosystem(prev => ({
        ideas: prev.ideas.map(i => i.id === id ? enrichedIdea : i),
        connections: [...prev.connections.filter(c => c.source !== id && c.target !== id), ...newConnections],
      }));
    } catch (error) {
      setEcosystem(prev => ({ ...prev, ideas: prev.ideas.map(i => i.id === id ? updatedRawIdea : i) }));
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateIdeaFields = (id: string, updatedFields: Partial<Idea>) => {
    setEcosystem(prev => ({
      ...prev,
      ideas: prev.ideas.map(i => i.id === id ? { ...i, ...updatedFields } : i)
    }));
  };

  const handleToggleBasis = (id: string) => {
    setEcosystem(prev => ({
      ...prev,
      ideas: prev.ideas.map(i => i.id === id ? { ...i, isProductBasis: !i.isProductBasis } : i)
    }));
  };

  const handleVisualize = async (id: string) => {
    const idea = ecosystem.ideas.find(i => i.id === id);
    if (!idea) return;

    setIsLoading(true);
    setLoadingText(UI_STRINGS.GENERATING_IMAGE);
    try {
      const imageUrl = await generateImageForIdea(idea);
      setEcosystem(prev => ({
        ...prev,
        ideas: prev.ideas.map(i => i.id === id ? { ...i, imageUrl } : i)
      }));
    } catch (error) {
      console.error("Vizualizacija ni uspela:", error);
      alert("Napaka pri generiranju slike.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateBlueprint = async (id: string) => {
    const idea = ecosystem.ideas.find(i => i.id === id);
    if (!idea) return;

    setIsLoading(true);
    setLoadingText(UI_STRINGS.GENERATING_BLUEPRINT);
    try {
      const blueprint = await generateBlueprint(idea);
      setEcosystem(prev => ({
        ...prev,
        ideas: prev.ideas.map(i => i.id === id ? { ...i, blueprint } : i)
      }));
    } catch (error) {
      console.error("Generiranje načrta ni uspelo:", error);
      alert("Napaka pri pripravi tehničnega načrta.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteIdea = (id: string) => {
    setEcosystem(prev => ({
      ideas: prev.ideas.filter(i => i.id !== id),
      connections: prev.connections.filter(c => c.source !== id && c.target !== id)
    }));
    if (selectedId === id) setSelectedId(null);
    if (selectedIdeaIds.has(id)) {
      const newSelected = new Set(selectedIdeaIds);
      newSelected.delete(id);
      setSelectedIdeaIds(newSelected);
    }
  };

  const displayIdeas = useMemo(() => {
    let res = ecosystem.ideas.filter(idea => {
      if (!searchQuery) return true;
      const query = searchQuery.toLowerCase();
      
      const inRaw = idea.rawContent.toLowerCase().includes(query);
      const inSummary = idea.analysis?.summary?.toLowerCase().includes(query);
      const inType = idea.type.toLowerCase().includes(query);
      const inBusinessName = idea.businessData?.productName?.toLowerCase().includes(query);
      const inBusinessValue = idea.businessData?.valueProposition?.toLowerCase().includes(query);
      const inSentiment = idea.analysis?.sentiment?.toLowerCase().includes(query);
      const inTags = idea.analysis?.tags?.some(tag => tag.toLowerCase().includes(query));
      const inThemes = idea.analysis?.themes?.some(theme => theme.toLowerCase().includes(query));
      const inThoughts = idea.analysis?.expandedThoughts?.some(thought => thought.toLowerCase().includes(query));

      return (
        inRaw || inSummary || inType || inBusinessName || 
        inBusinessValue || inSentiment || inTags || inThemes || inThoughts
      );
    });

    if (sortBy === 'newest') res.sort((a, b) => b.timestamp - a.timestamp);
    if (sortBy === 'oldest') res.sort((a, b) => a.timestamp - b.timestamp);
    return res;
  }, [ecosystem.ideas, sortBy, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500/30">
      <header className="sticky top-0 z-50 glass border-b border-slate-800 p-4 flex items-center justify-between shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-cyan-600 to-blue-700 rounded-2xl flex items-center justify-center shadow-lg shadow-cyan-900/50">
            <i className="fas fa-bolt text-white text-2xl"></i>
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
              {UI_STRINGS.APP_NAME} <span className="text-cyan-500 text-sm font-mono tracking-normal ml-1">OS</span>
            </h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Innovation Engine v2.5</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Gumb za AI Chat */}
          <button 
            onClick={() => setIsChatOpen(!isChatOpen)}
            title={UI_STRINGS.CHAT_TITLE}
            className={`w-10 h-10 flex items-center justify-center bg-slate-900/80 rounded-full border transition-all group ${isChatOpen ? 'border-cyan-500 text-cyan-400' : 'border-slate-800 hover:border-cyan-500/50 hover:text-cyan-400'}`}
          >
            <i className="fas fa-comment-dots text-sm"></i>
          </button>

          {/* Gumb za pomoč */}
          <button 
            onClick={() => setShowHelpModal(true)}
            title={UI_STRINGS.HELP_TITLE}
            className="w-10 h-10 flex items-center justify-center bg-slate-900/80 rounded-full border border-slate-800 hover:border-cyan-500/50 hover:text-cyan-400 transition-all group"
          >
            <i className="fas fa-question-circle text-sm text-slate-400 group-hover:text-cyan-400"></i>
          </button>

          {/* Gumb za globalno analizo */}
          <button 
            onClick={handleGenerateInsights}
            disabled={isLoading || ecosystem.ideas.length === 0}
            title={UI_STRINGS.ANALYZE}
            className="w-10 h-10 flex items-center justify-center bg-slate-900/80 rounded-full border border-slate-800 hover:border-violet-500/50 hover:text-violet-400 transition-all group disabled:opacity-50"
          >
            <i className="fas fa-brain text-sm text-slate-400 group-hover:text-violet-400"></i>
          </button>

          {/* Hitra sinhronizacija v oblak */}
          <button 
            onClick={handleCloudSync}
            disabled={isSyncing}
            title="Hitra sinhronizacija v oblak"
            className="w-10 h-10 flex items-center justify-center bg-slate-900/80 rounded-full border border-slate-800 hover:border-cyan-500/50 hover:text-cyan-400 transition-all group disabled:opacity-50"
          >
            <i className={`fas fa-cloud text-sm ${isSyncing ? 'animate-pulse text-cyan-400' : 'text-slate-400 group-hover:text-cyan-400'}`}></i>
          </button>

          <button 
            onClick={() => setShowSyncModal(true)}
            className="flex items-center gap-2 px-3 py-1 bg-slate-900/80 rounded-full border border-slate-800 hover:border-cyan-500/50 transition-all group"
          >
            <i className={`fas fa-cloud-upload-alt text-xs ${isSyncing ? 'animate-bounce' : 'text-slate-400 group-hover:text-cyan-400'}`}></i>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest group-hover:text-slate-200">
              {ecosystem.lastSyncedAt ? 'Sinhronizirano' : 'Lokalno'}
            </span>
          </button>

          <nav className="flex gap-2 p-1 bg-slate-900/50 rounded-2xl border border-slate-800">
            <button 
              onClick={() => setIsSelectionMode(!isSelectionMode)}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${isSelectionMode ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-900/40' : 'text-slate-400 hover:text-white'}`}
            >
              <i className="fas fa-layer-group mr-2"></i> {UI_STRINGS.SELECTION_MODE}
            </button>
            <div className="w-px h-6 bg-slate-800 self-center mx-1"></div>
            <button onClick={() => setView('map')} className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${view === 'map' ? 'bg-slate-800 text-cyan-400' : 'text-slate-500 hover:text-white'}`}>
              <i className="fas fa-project-diagram mr-2"></i> {UI_STRINGS.MAP_VIEW}
            </button>
            <button onClick={() => setView('timeline')} className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${view === 'timeline' ? 'bg-slate-800 text-cyan-400' : 'text-slate-500 hover:text-white'}`}>
              <i className="fas fa-history mr-2"></i> {UI_STRINGS.TIMELINE_VIEW}
            </button>
            <button onClick={() => setView('list')} className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${view === 'list' ? 'bg-slate-800 text-cyan-400' : 'text-slate-500 hover:text-white'}`}>
              <i className="fas fa-list mr-2"></i> {UI_STRINGS.LIST_VIEW}
            </button>
          </nav>
        </div>
      </header>

      {/* AI Chat Bot */}
      <AIChatBot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} ecosystem={ecosystem} />

      {/* Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" onClick={() => setShowHelpModal(false)}></div>
          <div className="relative glass w-full max-w-2xl p-10 rounded-[2.5rem] border-cyan-500/30 shadow-2xl animate-in zoom-in-95 duration-300">
            <button onClick={() => setShowHelpModal(false)} className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors">
              <i className="fas fa-times text-2xl"></i>
            </button>
            
            <div className="flex items-center gap-6 mb-8">
              <div className="w-14 h-14 bg-cyan-500/20 rounded-2xl flex items-center justify-center text-cyan-400">
                <i className="fas fa-info-circle text-3xl"></i>
              </div>
              <div>
                <h2 className="text-3xl font-black text-white tracking-tighter">{UI_STRINGS.HELP_TITLE}</h2>
                <p className="text-[10px] text-cyan-400 uppercase font-black tracking-widest">Kako kar najbolje izkoristiti Iskra OS</p>
              </div>
            </div>

            <div className="space-y-8">
              <div className="p-6 bg-slate-900/60 rounded-3xl border border-slate-800">
                <h4 className="text-lg font-black text-white mb-2 flex items-center gap-2">
                  <i className="fas fa-search text-cyan-500"></i> {UI_STRINGS.HELP_SEARCH_TITLE}
                </h4>
                <p className="text-sm text-slate-400 mb-4">{UI_STRINGS.HELP_SEARCH_DESC}</p>
                <ul className="space-y-2">
                  <li className="text-xs text-slate-200 flex gap-3"><span className="text-cyan-500 font-black">•</span> {UI_STRINGS.HELP_SEARCH_TIP_1}</li>
                  <li className="text-xs text-slate-200 flex gap-3"><span className="text-cyan-500 font-black">•</span> {UI_STRINGS.HELP_SEARCH_TIP_2}</li>
                  <li className="text-xs text-slate-200 flex gap-3"><span className="text-cyan-500 font-black">•</span> {UI_STRINGS.HELP_SEARCH_TIP_3}</li>
                  <li className="text-xs text-slate-200 flex gap-3"><span className="text-cyan-500 font-black">•</span> {UI_STRINGS.HELP_SEARCH_TIP_4}</li>
                </ul>
              </div>

              <div className="p-6 bg-slate-900/60 rounded-3xl border border-slate-800">
                <h4 className="text-lg font-black text-white mb-2 flex items-center gap-2">
                  <i className="fas fa-project-diagram text-cyan-500"></i> {UI_STRINGS.HELP_MAP_TITLE}
                </h4>
                <p className="text-sm text-slate-400">{UI_STRINGS.HELP_MAP_DESC}</p>
              </div>
            </div>

            <div className="mt-10 flex justify-center">
              <button 
                onClick={() => setShowHelpModal(false)}
                className="px-10 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded-xl transition-all uppercase tracking-widest text-xs shadow-lg shadow-cyan-900/40"
              >
                Razumem, gremo ustvarjat!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Insights Modal */}
      {showInsightsModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" onClick={() => setShowInsightsModal(false)}></div>
          <div className="relative glass w-full max-w-3xl p-10 rounded-[2.5rem] border-violet-500/30 shadow-2xl shadow-violet-900/20 animate-in zoom-in-95 duration-300 overflow-y-auto max-h-[85vh] custom-scrollbar">
            <button onClick={() => setShowInsightsModal(false)} className="absolute top-8 right-8 text-slate-500 hover:text-white transition-colors">
              <i className="fas fa-times text-2xl"></i>
            </button>
            
            <div className="flex items-center gap-6 mb-8">
              <div className="w-14 h-14 bg-violet-500/20 rounded-2xl flex items-center justify-center text-violet-400">
                <i className="fas fa-brain text-3xl"></i>
              </div>
              <div>
                <h2 className="text-3xl font-black text-white tracking-tighter">{UI_STRINGS.ANALYZE}</h2>
                <p className="text-[10px] text-violet-400 uppercase font-black tracking-widest">Globalni vpogledi v vaš ustvarjalni ekosistem</p>
              </div>
            </div>

            <div className="relative p-8 bg-slate-900/60 rounded-[2rem] border border-violet-500/10 shadow-inner">
               <div className="absolute -top-3 left-10 px-4 py-1 bg-violet-600 rounded-full text-[10px] font-black uppercase tracking-widest text-white shadow-lg">
                 AI Povzetek
               </div>
               <div className="text-slate-200 text-lg leading-relaxed whitespace-pre-wrap font-medium">
                 {globalInsights}
               </div>
            </div>

            <div className="mt-8 flex justify-center">
              <button 
                onClick={() => setShowInsightsModal(false)}
                className="px-10 py-3 bg-slate-800 hover:bg-slate-700 text-white font-black rounded-xl transition-all uppercase tracking-widest text-xs"
              >
                Zapri vpoglede
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Sync Modal */}
      {showSyncModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" onClick={() => setShowSyncModal(false)}></div>
          <div className="relative glass w-full max-w-2xl p-8 rounded-[2.5rem] border-slate-700 shadow-2xl animate-in zoom-in-95 duration-300 overflow-y-auto max-h-[90vh] custom-scrollbar">
            <button onClick={() => setShowSyncModal(false)} className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors">
              <i className="fas fa-times text-xl"></i>
            </button>
            
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-2xl flex items-center justify-center text-cyan-400">
                <i className="fas fa-sync-alt text-2xl"></i>
              </div>
              <div>
                <h2 className="text-2xl font-black text-white">{UI_STRINGS.SYNC_CLOUD}</h2>
                <p className="text-xs text-slate-500 uppercase font-black tracking-widest">Povežite Iskra OS s svojim digitalnim svetom</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
               {/* Google Drive Card */}
               <div className={`p-6 rounded-3xl border transition-all ${cloudStatus.google.connected ? 'bg-blue-600/10 border-blue-500/50' : 'bg-slate-900/50 border-slate-800 hover:border-blue-500/30'}`}>
                  <div className="w-10 h-10 mb-4 bg-white/10 rounded-xl flex items-center justify-center text-blue-400">
                    <i className="fab fa-google text-xl"></i>
                  </div>
                  <h4 className="text-sm font-black text-white mb-1">{UI_STRINGS.CLOUD_GOOGLE}</h4>
                  <p className="text-[10px] text-slate-500 mb-4">{cloudStatus.google.connected ? 'Varno povezano' : 'Shranjujte v Google Drive'}</p>
                  <button 
                    onClick={() => handleProviderConnect('google')}
                    className={`w-full py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${cloudStatus.google.connected ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-400 hover:bg-blue-500 hover:text-white'}`}
                  >
                    {cloudStatus.google.connected ? UI_STRINGS.CLOUD_CONNECTED : UI_STRINGS.CLOUD_CONNECT}
                  </button>
               </div>

               {/* Microsoft OneDrive Card */}
               <div className={`p-6 rounded-3xl border transition-all ${cloudStatus.microsoft.connected ? 'bg-sky-600/10 border-sky-500/50' : 'bg-slate-900/50 border-slate-800 hover:border-sky-500/30'}`}>
                  <div className="w-10 h-10 mb-4 bg-white/10 rounded-xl flex items-center justify-center text-sky-400">
                    <i className="fab fa-microsoft text-xl"></i>
                  </div>
                  <h4 className="text-sm font-black text-white mb-1">{UI_STRINGS.CLOUD_MICROSOFT}</h4>
                  <p className="text-[10px] text-slate-500 mb-4">{cloudStatus.microsoft.connected ? 'Varno povezano' : 'Poslovna sinhronizacija'}</p>
                  <button 
                    onClick={() => handleProviderConnect('microsoft')}
                    className={`w-full py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${cloudStatus.microsoft.connected ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-400 hover:bg-sky-500 hover:text-white'}`}
                  >
                    {cloudStatus.microsoft.connected ? UI_STRINGS.CLOUD_CONNECTED : UI_STRINGS.CLOUD_CONNECT}
                  </button>
               </div>

               {/* Android Sync Card */}
               <div className={`p-6 rounded-3xl border transition-all ${cloudStatus.android.connected ? 'bg-green-600/10 border-green-500/50' : 'bg-slate-900/50 border-slate-800 hover:border-green-500/30'}`}>
                  <div className="w-10 h-10 mb-4 bg-white/10 rounded-xl flex items-center justify-center text-green-400">
                    <i className="fab fa-android text-xl"></i>
                  </div>
                  <h4 className="text-sm font-black text-white mb-1">{UI_STRINGS.CLOUD_ANDROID}</h4>
                  <p className="text-[10px] text-slate-500 mb-4">{cloudStatus.android.connected ? 'Naprava povezana' : 'Mobilni dostop'}</p>
                  <button 
                    onClick={() => handleProviderConnect('android')}
                    className={`w-full py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${cloudStatus.android.connected ? 'bg-green-500 text-white' : 'bg-slate-800 text-slate-400 hover:bg-green-500 hover:text-white'}`}
                  >
                    {cloudStatus.android.connected ? UI_STRINGS.CLOUD_CONNECTED : UI_STRINGS.CLOUD_CONNECT}
                  </button>
               </div>
            </div>

            <div className="space-y-6">
              <div className="p-6 bg-slate-900/50 rounded-3xl border border-slate-800">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">{UI_STRINGS.SYNC_ID_LABEL}</p>
                <div className="flex items-center justify-between gap-4">
                  <code className="text-lg font-mono text-cyan-400 font-bold bg-slate-950 px-4 py-2 rounded-xl flex-1">{ecosystem.syncId}</code>
                  <button 
                    onClick={() => {navigator.clipboard.writeText(ecosystem.syncId || ''); alert('Kopirano!');}}
                    className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
                  >
                    <i className="fas fa-copy text-white"></i>
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <button 
                  onClick={handleCloudSync}
                  disabled={isSyncing}
                  className="w-full py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded-2xl transition-all shadow-xl shadow-cyan-900/40 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isSyncing ? <i className="fas fa-spinner animate-spin"></i> : <i className="fas fa-cloud-upload-alt"></i>}
                  {UI_STRINGS.SYNC_UPLOAD}
                </button>

                <div className="relative py-2 flex items-center gap-4">
                  <div className="flex-1 h-px bg-slate-800"></div>
                  <span className="text-[10px] font-black text-slate-600 uppercase">ALI PRENESI</span>
                  <div className="flex-1 h-px bg-slate-800"></div>
                </div>

                <div className="flex gap-3">
                  <input 
                    type="text" 
                    value={syncInputKey}
                    onChange={(e) => setSyncInputKey(e.target.value)}
                    placeholder="Vnesite Sync ID"
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                  <button 
                    onClick={handleDownloadFromCloud}
                    disabled={isSyncing || !syncInputKey}
                    className="px-6 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-all disabled:opacity-50"
                  >
                    {UI_STRINGS.SYNC_DOWNLOAD}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {isSelectionMode && selectedIdeaIds.size > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[60] bg-slate-900 border border-amber-500/50 p-5 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-8 animate-in slide-in-from-bottom-12">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Sinteza v teku</span>
            <div className="text-lg font-bold text-white">
              {selectedIdeaIds.size} {UI_STRINGS.SELECTED_COUNT}
            </div>
          </div>
          <button 
            onClick={handleSynthesize}
            disabled={selectedIdeaIds.size < 2 || isLoading}
            className="px-8 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-xl shadow-amber-900/40 disabled:opacity-30 flex items-center gap-3"
          >
            <i className="fas fa-magic"></i> {UI_STRINGS.GENERATE_FINAL}
          </button>
          <button onClick={() => {setIsSelectionMode(false); setSelectedIdeaIds(new Set());}} className="text-slate-500 hover:text-white transition-colors">
            <i className="fas fa-times-circle text-xl"></i>
          </button>
        </div>
      )}

      <main className="flex-1 container mx-auto px-4 py-10 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 flex flex-col gap-8">
            <IdeaInput onAddIdea={handleAddIdea} isLoading={isLoading} />
            
            <div className="glass p-8 rounded-3xl border-slate-800 shadow-xl">
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-6">Arhiv vaših misli</h3>
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-cyan-500/30 transition-all">
                  <span className="text-3xl font-black text-cyan-500">{ecosystem.ideas.length}</span>
                  <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Vse Iskre</p>
                </div>
                <div className="bg-slate-900/80 p-5 rounded-2xl border border-slate-800 hover:border-amber-500/30 transition-all">
                  <span className="text-3xl font-black text-amber-500">{ecosystem.ideas.filter(i => i.type === 'produkt').length}</span>
                  <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Produkti</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-6">
            {view === 'map' ? (
              <div className="space-y-8 animate-in fade-in duration-700">
                <IdeaMap ideas={ecosystem.ideas} connections={ecosystem.connections} onSelectIdea={setSelectedId} />
                {selectedId && (
                  <div className="animate-in slide-in-from-bottom-8 duration-500">
                    <IdeaCard 
                      idea={ecosystem.ideas.find(i => i.id === selectedId)!} 
                      connections={ecosystem.connections} 
                      allIdeas={ecosystem.ideas} 
                      onUpdate={handleUpdateIdea} 
                      onUpdateFull={handleUpdateIdeaFields}
                      onUpgradeIdea={handleUpgradeIdea}
                      onPromoteToIdea={(content, type) => handleAddIdea(content, (type as any) || 'besedilo')}
                      onSynthesizePlan={handleSynthesizeSingle}
                      onDelete={handleDeleteIdea}
                      onToggleBasis={handleToggleBasis}
                      onVisualize={handleVisualize}
                      onGenerateBlueprint={handleGenerateBlueprint}
                      isSelectionMode={isSelectionMode} 
                      isSelected={selectedIdeaIds.has(selectedId)} 
                      onToggleSelect={toggleSelectIdea} 
                    />
                  </div>
                )}
              </div>
            ) : view === 'timeline' ? (
              <div className="space-y-8 animate-in fade-in duration-700">
                <IdeaTimeline 
                  ideas={ecosystem.ideas} 
                  onSelectIdea={setSelectedId} 
                  selectedId={selectedId} 
                />
                {selectedId && (
                  <div className="animate-in slide-in-from-bottom-8 duration-500">
                    <IdeaCard 
                      idea={ecosystem.ideas.find(i => i.id === selectedId)!} 
                      connections={ecosystem.connections} 
                      allIdeas={ecosystem.ideas} 
                      onUpdate={handleUpdateIdea} 
                      onUpdateFull={handleUpdateIdeaFields}
                      onUpgradeIdea={handleUpgradeIdea}
                      onPromoteToIdea={(content, type) => handleAddIdea(content, (type as any) || 'besedilo')}
                      onSynthesizePlan={handleSynthesizeSingle}
                      onDelete={handleDeleteIdea}
                      onToggleBasis={handleToggleBasis}
                      onVisualize={handleVisualize}
                      onGenerateBlueprint={handleGenerateBlueprint}
                      isSelectionMode={isSelectionMode} 
                      isSelected={selectedIdeaIds.has(selectedId)} 
                      onToggleSelect={toggleSelectIdea} 
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-6 animate-in fade-in duration-700">
                <div className="flex flex-col md:flex-row gap-4 mb-2">
                  <div className="relative flex-1">
                    <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"></i>
                    <input 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Išči po vsebini, tipu (produkt), sentimentu, oznakah..."
                      className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-12 pr-4 py-4 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all"
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery('')}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                      >
                        <i className="fas fa-times-circle"></i>
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <select 
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-4 text-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 cursor-pointer"
                    >
                      <option value="newest">{UI_STRINGS.SORT_NEWEST}</option>
                      <option value="oldest">{UI_STRINGS.SORT_OLDEST}</option>
                    </select>
                  </div>
                </div>

                {displayIdeas.length === 0 ? (
                  <div className="p-12 glass rounded-3xl border-dashed border-slate-700 text-center flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center text-slate-600">
                      <i className="fas fa-search text-3xl"></i>
                    </div>
                    <p className="text-slate-400 font-medium">{UI_STRINGS.SEARCH_NO_RESULTS}</p>
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="text-cyan-500 hover:text-cyan-400 text-sm font-bold uppercase tracking-widest"
                    >
                      Počisti iskanje
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {displayIdeas.map(idea => (
                      <IdeaCard 
                        key={idea.id} 
                        idea={idea} 
                        connections={ecosystem.connections} 
                        allIdeas={ecosystem.ideas} 
                        onUpdate={handleUpdateIdea}
                        onUpdateFull={handleUpdateIdeaFields}
                        onUpgradeIdea={handleUpgradeIdea}
                        onPromoteToIdea={(content, type) => handleAddIdea(content, (type as any) || 'besedilo')}
                        onSynthesizePlan={handleSynthesizeSingle}
                        onDelete={handleDeleteIdea}
                        onToggleBasis={handleToggleBasis}
                        onVisualize={handleVisualize}
                        onGenerateBlueprint={handleGenerateBlueprint}
                        isSelectionMode={isSelectionMode}
                        isSelected={selectedIdeaIds.has(idea.id)}
                        onToggleSelect={toggleSelectIdea}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      {(isLoading || isSyncing) && (
        <div className="fixed inset-0 z-[200] bg-slate-950/80 backdrop-blur-md flex items-center justify-center">
          <div className="flex flex-col items-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-cyan-500/10 border-t-cyan-500 rounded-full animate-spin"></div>
              <i className="fas fa-bolt absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-cyan-500 text-3xl animate-pulse"></i>
            </div>
            <p className="text-cyan-400 font-black uppercase tracking-[0.3em] text-sm animate-pulse">
              {isSyncing ? 'Sinhronizacija...' : loadingText}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
