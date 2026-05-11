import { BookOpen, PenTool, Layout, Calendar, Church, Search, PlusCircle, Camera, List, Book, Image, Play, Settings, LogOut, MessageSquare, Trash2, ArrowLeft, Share2, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useEffect, useRef } from 'react';
import { 
  BrowserRouter as Router, 
  Routes, 
  Route, 
  useNavigate, 
  useLocation,
  Link,
  useParams
} from 'react-router-dom';
import { auth } from './firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User } from 'firebase/auth';
import { Sermon, sermonService } from './services/firestoreService';
import { GoogleGenAI } from "@google/genai";
import { jsPDF } from 'jspdf';

// Models & AI
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// --- Components ---

const SplashScreen = ({ onComplete }: { onComplete: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 3500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 ministerial-gradient flex flex-col items-center justify-center text-white overflow-hidden">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="relative"
      >
        <motion.div
          animate={{ rotateY: [0, -180, -180, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="perspective-1000 mb-8"
        >
          <BookOpen size={100} className="text-brand-gold" />
        </motion.div>
        
        <div className="text-center">
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-4xl font-serif font-bold mb-2 tracking-wide"
          >
            Caderno do Pregador
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ delay: 1 }}
            className="text-brand-gold-light italic tracking-widest text-sm"
          >
            "Seus esboços. Sua voz. Sua mensagem."
          </motion.p>
        </div>
      </motion.div>
      
      <motion.div 
        className="absolute bottom-10 left-1/2 -translate-x-1/2 w-48 h-1 bg-white/10 rounded-full overflow-hidden"
      >
        <motion.div 
          initial={{ x: "-100%" }}
          animate={{ x: "0%" }}
          transition={{ duration: 3, ease: "linear" }}
          className="w-full h-full bg-brand-gold"
        />
      </motion.div>
    </div>
  );
};

const AuthGate = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-blue"></div>
    </div>
  );

  if (!user) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
        <BookOpen size={60} className="text-brand-blue mb-6" />
        <h1 className="text-3xl font-serif font-bold text-center mb-4">Bem-vindo ao Caderno do Pregador</h1>
        <p className="text-gray-600 text-center mb-8 max-w-sm">
          Sincronize seus esboços, acesse ferramentas de estudo e conte com suporte da IA.
        </p>
        <button
          onClick={login}
          className="w-full max-w-xs py-4 px-6 ministerial-gradient text-white font-bold rounded-xl shadow-lg hover:opacity-90 transition-all flex items-center justify-center gap-3"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6 bg-white p-1 rounded-full" alt="Google" />
          Entrar com Google
        </button>
      </div>
    );
  }

  return <>{children}</>;
};

const LayoutWrapper = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = auth.currentUser;

  const tabs = [
    { icon: Layout, label: 'Início', path: '/' },
    { icon: List, label: 'Esboços', path: '/sketches' },
    { icon: Book, label: 'Bíblia', path: '/bible' },
    { icon: UserIcon, label: 'Perfil', path: '/profile' }
  ];

  function UserIcon(props: any) {
    return user?.photoURL ? (
      <img src={user.photoURL} className="w-6 h-6 rounded-full border border-brand-gold" alt="" />
    ) : (
      <Settings {...props} />
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col max-w-md mx-auto relative shadow-2xl overflow-hidden border-x border-gray-100">
      <header className="p-4 flex items-center justify-between border-bottom border-gray-100 bg-white sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <BookOpen className="text-brand-blue" size={24} />
          <h2 className="font-serif font-bold text-lg">Caderno do Pregador</h2>
        </div>
        <button onClick={() => signOut(auth)} className="text-gray-400 hover:text-red-500 transition-colors">
          <LogOut size={20} />
        </button>
      </header>

      <main className="flex-1 overflow-y-auto pb-24 scroll-smooth">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <nav className="fixed bottom-0 w-full max-w-md bg-white border-t border-gray-100 flex justify-around p-3 z-10">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location.pathname === tab.path;
          return (
            <Link 
              key={tab.path} 
              to={tab.path}
              className={`flex flex-col items-center gap-1 transition-all ${isActive ? 'text-brand-gold scale-110' : 'text-gray-400 opacity-60'}`}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium uppercase tracking-widest">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

// --- View: Home ---

import { ocrService } from './services/ocrService';

const ScanView = () => {
  const [image, setImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const processOCR = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const text = await ocrService.extractTextFromImage(image);
      setExtractedText(text);
    } catch (e) {
      alert("Erro ao processar imagem");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-6 pb-32">
      <h1 className="text-2xl font-serif">Digitalizar Esboço</h1>
      <p className="text-sm text-gray-500 italic">Capture anotações manuais ou folhas impressas para transformar em texto editável.</p>
      
      {!image ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="aspect-square bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-gray-100 transition-all"
        >
          <Camera size={48} className="text-brand-blue" />
          <p className="font-bold text-brand-blue">Tirar Foto ou Galeria</p>
          <input type="file" accept="image/*" capture="environment" ref={fileInputRef} hidden onChange={handleCapture} />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
            <img src={image} className="w-full h-auto" alt="Captura" />
            <button 
              onClick={() => setImage(null)}
              className="absolute top-2 right-2 p-2 bg-black/50 text-white rounded-full backdrop-blur-md"
            >
              <LogOut size={16} />
            </button>
          </div>
          
          <button 
            onClick={processOCR}
            disabled={loading}
            className="w-full py-4 ministerial-gradient text-white font-bold rounded-xl shadow-lg active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/20 border-t-white" />
                Processando...
              </>
            ) : 'Digitalizar Texto'}
          </button>
        </div>
      )}

      {extractedText && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex justify-between items-center">
            <h2 className="font-serif text-lg">Texto Extraído</h2>
            <button 
              onClick={() => {
                // Pass text to editor via state or context
                navigate('/editor/new', { state: { initialText: extractedText } });
              }}
              className="text-xs text-brand-gold font-bold uppercase"
            >
              Usar no Editor
            </button>
          </div>
          <div className="p-4 bg-brand-gold/5 rounded-xl border border-brand-gold/10 text-sm whitespace-pre-wrap font-mono leading-relaxed">
            {extractedText}
          </div>
        </motion.div>
      )}
    </div>
  );
};

const Home = () => {
  const navigate = useNavigate();
  
  const menuItems = [
    { 
      label: 'Novo Esboço', 
      desc: 'Criar esboço manual', 
      icon: PlusCircle, 
      color: 'bg-brand-blue text-white',
      path: '/editor/new'
    },
    { 
      label: 'Digitalizar', 
      desc: 'OCR para anotações', 
      icon: Camera, 
      color: 'bg-brand-gold text-white',
      path: '/scan'
    },
    { 
      label: 'Banco Bíblico', 
      desc: 'Grego, Hebraico, Mapas', 
      icon: Book, 
      color: 'bg-indigo-900 text-white',
      path: '/bible'
    },
    { 
      label: 'Ilustrações', 
      desc: 'Banco de histórias', 
      icon: Image, 
      color: 'bg-emerald-900 text-white',
      path: '/illustrations'
    },
    { 
      label: 'Modo Púlpito', 
      desc: 'Assistente de pregação', 
      icon: Play, 
      color: 'bg-red-900 text-white',
      path: '/pulpit-mode'
    }
  ];

  return (
    <div className="p-4 space-y-6">
      <section className="bg-brand-blue rounded-2xl p-6 text-white relative overflow-hidden shadow-lg">
        <div className="relative z-10">
          <p className="text-sm text-brand-gold-light italic opacity-80 mb-1">Boas-vindas,</p>
          <h1 className="text-2xl font-serif mb-4">Ministro {auth.currentUser?.displayName?.split(' ')[0]}</h1>
          <div className="flex gap-4">
            <div className="flex-1 bg-white/10 rounded-xl p-3 backdrop-blur-sm border border-white/5">
              <p className="text-xs opacity-60">Esboços salvos</p>
              <p className="text-xl font-bold">12</p>
            </div>
            <div className="flex-1 bg-white/10 rounded-xl p-3 backdrop-blur-sm border border-white/5">
              <p className="text-xs opacity-60">Próxima agenda</p>
              <p className="text-xl font-bold">Domingo</p>
            </div>
          </div>
        </div>
        <PenTool className="absolute -right-8 -bottom-8 opacity-10 rotate-12" size={200} />
      </section>

      <div className="grid grid-cols-2 gap-3">
        {menuItems.map((item, idx) => (
          <button
            key={idx}
            onClick={() => navigate(item.path)}
            className={`flex flex-col p-4 rounded-2xl shadow-sm border border-gray-50 text-left transition-transform active:scale-95 ${item.color}`}
          >
            <item.icon className="mb-3" size={24} />
            <h3 className="font-bold text-sm">{item.label}</h3>
            <p className="text-[10px] opacity-70 leading-tight">{item.desc}</p>
          </button>
        ))}
      </div>

      <section>
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-serif text-xl">Esboços Recentes</h2>
          <Link to="/sketches" className="text-xs text-brand-gold font-bold uppercase tracking-wider">Ver todos</Link>
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-3 bg-white border border-gray-100 rounded-xl hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center text-brand-blue">
                <Layout size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm truncate">A Armadura de Deus</h4>
                <p className="text-[10px] text-gray-400">Efésios 6:10-18 • Há 2 dias</p>
              </div>
              <button className="p-2 text-gray-300">
                <Play size={16} />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

// --- View: Editor ---

// Helper Component for Auto-resizing Textarea
const AutoResizeTextarea = ({ value, onChange, placeholder, className, rows = 3 }: { 
  value: string, 
  onChange: (val: string) => void, 
  placeholder?: string,
  className?: string,
  rows?: number
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${className} overflow-hidden resize-none`}
      rows={rows}
    />
  );
};

const SermonEditor = () => {
  const location = useLocation();
  const initialData = location.state?.sermon as Sermon | undefined;
  const initialTextFromOCR = location.state?.initialText || '';
  
  const [sermon, setSermon] = useState<Partial<Sermon>>(initialData || {
    title: '',
    scripture: '',
    objective: '',
    introduction: initialTextFromOCR,
    historyContext: '',
    illustrations: '',
    applications: '',
    conclusion: '',
    appeal: '',
    divisions: [{ title: '', content: '' }],
    originalWords: []
  });

  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [showTeofilo, setShowTeofilo] = useState(false);
  const [teofiloInput, setTeofiloInput] = useState('');
  const [teofiloResponse, setTeofiloResponse] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSave = async () => {
    if (!sermon.title) return alert('Dê um título ao seu esboço');
    setSaving(true);
    try {
      if (sermon.id) {
        await sermonService.updateSermon(sermon.id, sermon);
      } else {
        await sermonService.createSermon({
          ...sermon as Sermon,
          ownerId: auth.currentUser!.uid,
        });
      }
      alert('Salvo com sucesso!');
      navigate('/sketches');
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    let y = 20;
    
    doc.setFontSize(22);
    doc.text(sermon.title || 'Esboço Sem Título', 20, y);
    y += 10;
    
    doc.setFontSize(12);
    doc.setTextColor(100);
    doc.text(`Texto Base: ${sermon.scripture || ''}`, 20, y);
    y += 10;

    const sections = [
      { label: 'Introdução', value: sermon.introduction },
      { label: 'Contexto Histórico', value: sermon.historyContext },
      { label: 'Ilustrações', value: sermon.illustrations },
      { label: 'Aplicações', value: sermon.applications },
      { label: 'Conclusão', value: sermon.conclusion },
      { label: 'Apelo', value: sermon.appeal },
    ];

    sections.forEach(sec => {
      if (sec.value) {
        if (y > 270) { doc.addPage(); y = 20; }
        doc.setFontSize(14);
        doc.setTextColor(0, 33, 71); // Brand Blue
        doc.text(sec.label, 20, y);
        y += 7;
        doc.setFontSize(10);
        doc.setTextColor(50);
        const splitText = doc.splitTextToSize(sec.value, 170);
        doc.text(splitText, 20, y);
        y += (splitText.length * 5) + 10;
      }
    });

    sermon.divisions?.forEach((div, i) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.setFontSize(14);
      doc.setTextColor(0, 33, 71);
      doc.text(`${i + 1}. ${div.title}`, 20, y);
      y += 7;
      doc.setFontSize(10);
      doc.setTextColor(50);
      const splitText = doc.splitTextToSize(div.content, 170);
      doc.text(splitText, 20, y);
      y += (splitText.length * 5) + 10;
    });

    doc.save(`${sermon.title || 'esboco'}.pdf`);
  };

  const askTeofilo = async (command: string) => {
    setAiLoading(true);
    setTeofiloResponse(null);
    setShowTeofilo(true);
    try {
      const prompt = `Você é Teófilo, um assistente ministerial sábio, criativo e prestativo. 
      O usuário está preparando um sermão com o título "${sermon.title}".
      Solicitação do usuário: "${command}".
      
      Sua missão é:
      1. Ser extremamente útil e obediente ao que foi pedido.
      2. Fornecer conteúdo de alta qualidade teológica e ministerial.
      3. Se o usuário pedir um esboço, uma introdução ou ideias, forneça-as com profundidade.
      4. Responda sempre em Português do Brasil com um tom encorajador e profissional.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      if (!response.text) throw new Error("Sem resposta do Teófilo");
      setTeofiloResponse(response.text);
    } catch (e) {
      console.error(e);
      setTeofiloResponse("Teófilo teve um problema para responder. Por favor, tente novamente.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-6 pb-32">
      <div className="flex justify-between items-center bg-white sticky top-0 py-4 z-20 border-b border-gray-50">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(-1)} className="p-2 text-gray-400 hover:text-brand-blue transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-serif">{sermon.id ? 'Editar Esboço' : 'Novo Esboço'}</h1>
        </div>
        <div className="flex gap-2">
          {sermon.id && (
            <button 
              onClick={exportToPDF}
              className="p-2 text-brand-blue hover:bg-gray-50 rounded-lg transition-colors"
              title="Exportar PDF"
            >
              <Download size={20} />
            </button>
          )}
          <button 
            onClick={handleSave}
            disabled={saving}
            className="bg-brand-gold text-white px-4 py-2 rounded-lg text-sm font-bold shadow-md active:scale-95 disabled:opacity-50"
          >
            {saving ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Título do Sermão</label>
          <input 
            type="text" 
            placeholder="Ex: A Parábola do Semeador"
            className="w-full text-xl font-serif border-none p-0 focus:ring-0 placeholder:text-gray-200"
            value={sermon.title}
            onChange={e => setSermon({...sermon, title: e.target.value})}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Texto Base</label>
            <input 
              type="text" 
              placeholder="Mateus 13:1-23"
              className="w-full text-sm border border-gray-100 rounded-lg p-2 focus:border-brand-gold focus:ring-0 transition-all"
              value={sermon.scripture}
              onChange={e => setSermon({...sermon, scripture: e.target.value})}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Objetivo</label>
            <input 
              type="text" 
              placeholder="Ex: Encorajar a perseverança"
              className="w-full text-sm border border-gray-100 rounded-lg p-2 focus:border-brand-gold focus:ring-0 transition-all"
              value={sermon.objective}
              onChange={e => setSermon({...sermon, objective: e.target.value})}
            />
          </div>
        </div>

        {[
          { label: 'Introdução', key: 'introduction' },
          { label: 'Contexto Histórico', key: 'historyContext' },
        ].map(field => (
          <div key={field.key} className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{field.label}</label>
              <button 
                onClick={() => askTeofilo(`Ajude-me com o ${field.label} deste sermão.`)}
                className="text-[10px] text-brand-gold font-bold flex items-center gap-1 hover:underline"
              >
                <MessageSquare size={12} /> Teófilo
              </button>
            </div>
            <AutoResizeTextarea 
              rows={4}
              className="w-full text-sm border border-gray-100 rounded-xl p-3 focus:border-brand-gold focus:ring-0 transition-all bg-gray-50/50"
              value={(sermon as any)[field.key] || ''}
              onChange={val => setSermon({...sermon, [field.key]: val})}
            />
          </div>
        ))}

        <div className="space-y-3">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Corpo do Sermão (Divisões)</label>
          {sermon.divisions?.map((div, idx) => (
            <div key={idx} className="p-4 bg-brand-blue/5 rounded-2xl border border-brand-blue/5 space-y-2">
              <input 
                placeholder={`Ponto ${idx + 1}`}
                className="w-full font-bold text-brand-blue bg-transparent border-none p-0 focus:ring-0"
                value={div.title}
                onChange={e => {
                  const newDivs = [...(sermon.divisions || [])];
                  newDivs[idx].title = e.target.value;
                  setSermon({...sermon, divisions: newDivs});
                }}
              />
              <AutoResizeTextarea 
                placeholder="Desenvolvimento do ponto..."
                className="w-full text-sm bg-transparent border-none p-0 focus:ring-0"
                rows={3}
                value={div.content}
                onChange={val => {
                  const newDivs = [...(sermon.divisions || [])];
                  newDivs[idx].content = val;
                  setSermon({...sermon, divisions: newDivs});
                }}
              />
            </div>
          ))}
          <button 
            onClick={() => setSermon({...sermon, divisions: [...(sermon.divisions || []), { title: '', content: '' }]})}
            className="w-full py-3 border-2 border-dashed border-gray-100 rounded-2xl text-gray-400 text-xs font-bold hover:bg-gray-50 flex items-center justify-center gap-2"
          >
            <PlusCircle size={16} /> Adicionar Divisão
          </button>
        </div>

        {[
          { label: 'Ilustrações', key: 'illustrations' },
          { label: 'Aplicações Práticas', key: 'applications' },
          { label: 'Conclusão', key: 'conclusion' },
          { label: 'Apelo / Convite', key: 'appeal' },
        ].map(field => (
          <div key={field.key} className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{field.label}</label>
              <button 
                onClick={() => askTeofilo(`Sugira uma ideia para a seção de ${field.label}.`)}
                className="text-[10px] text-brand-gold font-bold flex items-center gap-1 hover:underline"
              >
                <MessageSquare size={12} /> Teófilo
              </button>
            </div>
            <AutoResizeTextarea 
              rows={3}
              className="w-full text-sm border border-gray-100 rounded-xl p-3 focus:border-brand-gold focus:ring-0 transition-all bg-gray-50/50"
              value={(sermon as any)[field.key] || ''}
              onChange={val => setSermon({...sermon, [field.key]: val})}
            />
          </div>
        ))}
      </div>
      
      {/* Mini AI Assistant Bar */}
      <motion.div 
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-24 left-4 right-4 max-w-md mx-auto z-20 pointer-events-none"
      >
        <div className="bg-brand-blue shadow-2xl rounded-2xl p-3 text-white flex items-center justify-between pointer-events-auto border border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-gold flex items-center justify-center text-brand-blue font-bold shadow-inner">T</div>
            <div>
              <p className="text-[10px] font-bold text-brand-gold uppercase tracking-widest">Teófilo</p>
              <p className="text-[11px] opacity-70">Como posso auxiliar seu estudo hoje?</p>
            </div>
          </div>
          <button 
            onClick={() => setShowTeofilo(true)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <Search size={20} />
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showTeofilo && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center p-4" onClick={() => setShowTeofilo(false)}>
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              onClick={e => e.stopPropagation()}
              className="bg-white w-full max-w-md rounded-t-3xl p-6 space-y-6 max-h-[80vh] overflow-y-auto"
            >
              <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto" />
              <div className="text-center">
                <h2 className="text-2xl font-serif mb-2">Assistente Teófilo</h2>
                <p className="text-sm text-gray-500 italic">"O pregador escreve. A tecnologia organiza. A IA auxilia."</p>
              </div>

              {teofiloResponse && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 bg-brand-blue/5 border border-brand-blue/10 rounded-2xl text-sm leading-relaxed text-gray-700 max-h-60 overflow-y-auto"
                >
                  <p className="font-bold text-brand-blue mb-1">Teófilo diz:</p>
                  <div className="whitespace-pre-wrap">{teofiloResponse}</div>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(teofiloResponse);
                      alert('Copiado!');
                    }}
                    className="mt-2 text-[10px] font-bold text-brand-gold uppercase tracking-widest hover:underline"
                  >
                    Copiar resposta
                  </button>
                </motion.div>
              )}

              {aiLoading && (
                <div className="py-10 flex flex-col items-center gap-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-gold border-transparent"></div>
                  <p className="text-xs text-gray-400 italic">Teófilo está analisando seu pedido...</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                {[
                  "Organizar texto",
                  "Contexto histórico",
                  "Palavras originais",
                  "Referências cruzadas",
                  "Sugerir ilustrações",
                  "Revisar ortografia"
                ].map(cmd => (
                  <button 
                    key={cmd}
                    onClick={() => {
                      askTeofilo(cmd);
                      setShowTeofilo(false);
                    }}
                    className="p-3 border border-gray-100 rounded-xl text-xs font-medium hover:bg-brand-blue hover:text-white transition-all text-left"
                  >
                    {cmd}
                  </button>
                ))}
              </div>
              
              <div className="p-2 bg-gray-50 rounded-2xl flex items-center gap-2 border border-gray-100 focus-within:border-brand-gold transition-colors">
                <input 
                  type="text" 
                  placeholder="Como posso auxiliar seu sermão?" 
                  className="flex-1 bg-transparent border-none text-sm focus:ring-0 px-2 py-2"
                  value={teofiloInput}
                  onChange={e => setTeofiloInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && teofiloInput.trim()) {
                      askTeofilo(teofiloInput);
                      setShowTeofilo(false);
                      setTeofiloInput('');
                    }
                  }}
                />
                <button 
                  onClick={() => {
                    if (teofiloInput.trim()) {
                      askTeofilo(teofiloInput);
                      setShowTeofilo(false);
                      setTeofiloInput('');
                    }
                  }}
                  className="w-10 h-10 bg-brand-blue text-white rounded-xl flex items-center justify-center hover:bg-brand-gold hover:text-brand-blue transition-all"
                >
                  <Search size={20} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Main App ---

const BibleBank = () => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const categories = [
    { id: 'hebrew', label: 'Hebraico', icon: 'א' },
    { id: 'greek', label: 'Grego', icon: 'Ω' },
    { id: 'aramaic', label: 'Aramaico', icon: '𐤀' },
    { id: 'cities', label: 'Cidades', icon: <Church size={20} /> },
    { id: 'regions', label: 'Regiões', icon: <Layout size={20} /> },
    { id: 'animals', label: 'Animais', icon: '🦁' },
    { id: 'geography', label: 'Geografia', icon: '🌍' }
  ];

  const handleSearch = async () => {
    if (!searchTerm && !activeCategory) return;
    setLoading(true);
    setResult(null);
    try {
      const prompt = `Você é Teófilo, assistente ministerial. O usuário quer saber sobre "${searchTerm}" na categoria "${activeCategory}". 
      Forneça o significado original (Etimologia/Raiz), contexto bíblico detalhado e referências. 
      Seja profundo, elegante e ministerial.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      setResult(response.text || "Nenhum resultado encontrado.");
    } catch (e) {
      console.error(e);
      setResult("Erro ao consultar o banco bíblico.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-6 pb-32">
      <header>
        <h1 className="text-2xl font-serif">Banco Bíblico</h1>
        <p className="text-xs text-gray-500 italic">Ferramentas de pesquisa para o seu estudo.</p>
      </header>

      {!activeCategory ? (
        <div className="grid grid-cols-2 gap-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className="p-6 bg-white border border-gray-100 rounded-2xl shadow-sm hover:border-brand-gold transition-all text-center space-y-2 flex flex-col items-center"
            >
              <div className="text-2xl text-brand-gold font-serif">{cat.icon}</div>
              <span className="font-bold text-sm text-brand-blue">{cat.label}</span>
            </button>
          ))}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          <button 
            onClick={() => { setActiveCategory(null); setResult(null); setSearchTerm(''); }}
            className="text-[10px] font-bold text-brand-gold uppercase flex items-center gap-1"
          >
            ← Voltar para Categorias
          </button>
          
          <div className="space-y-4">
            <h2 className="text-xl font-serif text-brand-blue">
              {categories.find(c => c.id === activeCategory)?.label}
            </h2>
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder={`Pesquisar em ${categories.find(c => c.id === activeCategory)?.label}...`}
                className="flex-1 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-brand-gold outline-none"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
              />
              <button 
                onClick={handleSearch}
                disabled={loading}
                className="w-12 h-12 bg-brand-blue text-white rounded-xl flex items-center justify-center hover:opacity-90 disabled:opacity-50"
              >
                <Search size={20} />
              </button>
            </div>
          </div>

          {loading && (
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-gold border-transparent"></div>
              <p className="text-xs text-gray-400 italic">Teófilo está consultando as escrituras...</p>
            </div>
          )}

          {result && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="p-6 ministerial-gradient text-white rounded-3xl shadow-xl relative overflow-hidden"
            >
              <div className="relative z-10 font-serif leading-relaxed text-sm whitespace-pre-wrap">
                {result}
              </div>
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <BookOpen size={100} />
              </div>
            </motion.div>
          )}

          {!result && !loading && (
            <div className="py-20 text-center opacity-20">
              <Search size={64} className="mx-auto mb-4" />
              <p className="text-sm">Digite um termo para começar sua pesquisa.</p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

const Illustrations = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const categories = [
    'Fé', 'Oração', 'Perseverança', 'Liderança', 'Família', 'Avivamento',
    'Evangelismo', 'Pecado', 'Graça', 'Santidade', 'Segunda Vinda', 'Espírito Santo',
    'Amor', 'Missões', 'Juventude', 'Casamento', 'Dízimos', 'Consolo',
    'Arrependimento', 'Humildade', 'Gratidão', 'Esperança', 'Justiça', 'Sabedoria'
  ];

  const getIllustration = async (category: string) => {
    setLoading(true);
    setResult(null);
    try {
      const prompt = `Você é Teófilo, assistente ministerial. O usuário precisa de uma ilustração impactante para um sermão sobre "${category}". 
      Pode ser uma história bíblica pouco conhecida sob um novo ângulo, uma história real, uma metáfora poderosa ou um exemplo contemporâneo. 
      Seja inspirador, detalhado e ministerial.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      setResult(response.text || "Nenhum resultado encontrado.");
    } catch (e) {
      console.error(e);
      setResult("Erro ao buscar ilustração.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-6 pb-32">
      <header>
        <h1 className="text-2xl font-serif">Ilustrações</h1>
        <p className="text-xs text-gray-500 italic">Histórias e exemplos para enriquecer sua mensagem.</p>
      </header>

      <div className="grid grid-cols-2 gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => getIllustration(cat)}
            className="p-4 bg-brand-blue/5 rounded-xl border border-brand-blue/5 text-[10px] font-bold text-brand-blue uppercase tracking-widest hover:bg-brand-blue hover:text-white transition-all text-center"
          >
            {cat}
          </button>
        ))}
      </div>

      {loading && (
        <div className="py-10 text-center animate-pulse">
          <p className="text-xs text-brand-gold font-bold">Teófilo está preparando uma história...</p>
        </div>
      )}

      {result && (
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm relative"
        >
          <div className="font-serif leading-relaxed text-sm whitespace-pre-wrap text-gray-700">
            {result}
          </div>
          <button 
            onClick={() => {
              navigator.clipboard.writeText(result);
              alert('Copiado!');
            }}
            className="mt-4 text-[10px] text-brand-gold font-bold uppercase tracking-widest border-t border-gray-50 pt-3 w-full text-left"
          >
            Copiado para o clipboard
          </button>
        </motion.div>
      )}
    </div>
  );
};

const PulpitMode = () => {
  const { sermonId } = useParams();
  const [sermon, setSermon] = useState<Sermon | null>(null);
  const [loading, setLoading] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (sermonId) {
      sermonService.getUserSermons(auth.currentUser!.uid).then(all => {
        const found = all?.find(s => s.id === sermonId);
        if (found) setSermon(found);
        setLoading(false);
      });
    }
  }, [sermonId]);

  useEffect(() => {
    const interval = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) return <div className="fixed inset-0 bg-black flex items-center justify-center text-white">Carregando...</div>;
  if (!sermon) return <div className="fixed inset-0 bg-black flex items-center justify-center text-white">Esboço não encontrado.</div>;

  return (
    <div className="fixed inset-0 z-50 bg-black text-white overflow-y-auto px-6 pt-12 pb-32">
      <header className="fixed top-0 left-0 right-0 p-4 bg-black/80 backdrop-blur-md flex justify-between items-center border-b border-white/5 z-10">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-[10px] font-bold text-brand-gold uppercase tracking-widest">Modo Púlpito Ativo</span>
        </div>
        <button onClick={() => navigate(-1)} className="text-[10px] font-bold opacity-40 uppercase hover:opacity-100 transition-opacity">Sair</button>
      </header>

      <div className="max-w-prose mx-auto space-y-12">
        <section className="space-y-4 text-center py-12">
          <h1 className="text-5xl font-serif text-brand-gold leading-tight tracking-tight">{sermon.title}</h1>
          <p className="text-xl text-gray-400 font-serif italic">{sermon.scripture}</p>
          {sermon.objective && <p className="text-xs text-brand-gold-light opacity-60 uppercase tracking-widest">Objetivo: {sermon.objective}</p>}
        </section>

        <section className="space-y-12">
          {sermon.introduction && (
            <div className="space-y-4">
              <h2 className="text-2xl font-serif text-brand-gold/60 uppercase text-xs tracking-widest border-b border-white/10 pb-2">Introdução</h2>
              <p className="text-2xl leading-relaxed text-gray-200">{sermon.introduction}</p>
            </div>
          )}

          {sermon.divisions?.map((div, i) => (
            <div key={i} className="space-y-4">
              <h2 className="text-3xl font-serif text-brand-gold border-l-4 border-brand-gold pl-4">{i + 1}. {div.title}</h2>
              <p className="text-2xl leading-relaxed text-gray-200 whitespace-pre-wrap">{div.content}</p>
            </div>
          ))}

          {sermon.illustrations && (
            <div className="space-y-4 p-6 bg-brand-gold/5 rounded-3xl border border-brand-gold/10">
              <h2 className="text-xl font-serif text-brand-gold italic">Ilustração</h2>
              <p className="text-xl leading-relaxed text-gray-300">{sermon.illustrations}</p>
            </div>
          )}

          {sermon.conclusion && (
            <div className="space-y-4">
              <h2 className="text-2xl font-serif text-brand-gold/60 uppercase text-xs tracking-widest border-b border-white/10 pb-2">Conclusão</h2>
              <p className="text-2xl leading-relaxed text-gray-200">{sermon.conclusion}</p>
            </div>
          )}
          
          {sermon.appeal && (
            <div className="space-y-4 p-6 border-2 border-brand-gold rounded-3xl">
              <h2 className="text-3xl font-serif text-brand-gold text-center">Apelo</h2>
              <p className="text-2xl leading-relaxed text-gray-200 text-center">{sermon.appeal}</p>
            </div>
          )}
        </section>
        
        <div className="h-40" />
      </div>

      <footer className="fixed bottom-0 left-0 right-0 p-6 bg-brand-blue border-t border-white/10 flex justify-between items-center shadow-2xl">
        <div className="space-y-1">
          <p className="text-[10px] text-brand-gold font-bold uppercase tracking-widest opacity-80">Cronômetro de Pregação</p>
          <p className="text-4xl font-mono tracking-tighter text-white font-bold">{formatTime(seconds)}</p>
        </div>
        <div className="flex gap-4">
          <button className="p-4 bg-white/10 rounded-2xl text-white">
            <Settings size={20} />
          </button>
        </div>
      </footer>
    </div>
  );
};

const SermonList = () => {
  const navigate = useNavigate();
  const [sketches, setSketches] = useState<Sermon[]>([]);
  const [loading, setLoading] = useState(true);
  const user = auth.currentUser;

  useEffect(() => {
    if (user) {
      sermonService.getUserSermons(user.uid).then(data => {
        setSketches(data || []);
        setLoading(false);
      });
    }
  }, [user]);

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-serif">Meus Esboços</h1>
        <div className="flex gap-2">
          <button className="p-2 bg-gray-50 rounded-lg text-gray-400"><Search size={20} /></button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(n => <div key={n} className="h-20 bg-gray-50 animate-pulse rounded-xl" />)}
        </div>
      ) : sketches.length === 0 ? (
        <div className="text-center py-20 px-8 text-gray-400 space-y-4 border-2 border-dashed border-gray-100 rounded-3xl">
          <Book size={48} className="mx-auto opacity-20" />
          <p>Você ainda não tem esboços salvos.</p>
          <Link to="/editor/new" className="inline-block text-brand-gold font-bold uppercase text-xs">Criar Primeiro Esboço</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {sketches.map((s) => (
            <div 
              key={s.id} 
              className="flex flex-col p-4 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow group"
            >
              <div 
                className="flex justify-between items-start mb-2 cursor-pointer"
                onClick={() => navigate('/editor/new', { state: { sermon: s } })}
              >
                <div className="flex-1">
                  <h3 className="font-bold text-lg leading-tight">{s.title}</h3>
                  <p className="text-xs text-gray-500 mb-2 line-clamp-1">{s.scripture || 'Sem texto base'}</p>
                </div>
                <span className="text-[10px] bg-brand-gold/10 text-brand-gold px-2 py-1 rounded font-bold uppercase whitespace-nowrap ml-2">
                  {s.biblicalBook || 'Sermão'}
                </span>
              </div>
              
              <div className="flex items-center justify-between pt-3 border-t border-gray-50 mt-auto">
                <div className="flex gap-4">
                   <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase">
                    <Church size={12} /> {s.church || 'Diversos'}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button 
                    onClick={() => {
                      if (window.confirm('Excluir este esboço permanentemente?')) {
                        sermonService.deleteSermon(s.id!).then(() => window.location.reload());
                      }
                    }} 
                    className="p-2 text-gray-200 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                  <button 
                    onClick={() => navigate(`/pulpit-mode/${s.id}`)}
                    className="p-2 text-brand-gold hover:bg-brand-gold/5 rounded-lg transition-colors"
                  >
                    <Play size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) return <SplashScreen onComplete={() => setShowSplash(false)} />;

  return (
    <Router>
      <AuthGate>
        <LayoutWrapper>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/editor/new" element={<SermonEditor />} />
            <Route path="/sketches" element={<SermonList />} />
            <Route path="/bible" element={<BibleBank />} />
            <Route path="/scan" element={<ScanView />} />
            <Route path="/profile" element={<div className="p-4"><h1 className="text-2xl font-serif mb-4">Perfil Ministerial</h1><p className="text-gray-400 italic">Configurações e Backup.</p></div>} />
            <Route path="/illustrations" element={<Illustrations />} />
            <Route path="/pulpit-mode/:sermonId" element={<PulpitMode />} />
          </Routes>
        </LayoutWrapper>
      </AuthGate>
    </Router>
  );
}
