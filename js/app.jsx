const { useState, useEffect } = React;

// ==========================================
// 共用元件
// ==========================================

const LucideIcon = ({ name, size = 24, className = "" }) => {
    useEffect(() => { if (window.lucide) window.lucide.createIcons(); });
    return (
        <span className={`inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
            <i data-lucide={name} style={{ width: size, height: size }}></i>
        </span>
    );
};

const AssistantMessage = ({ text }) => {
    const [displayText, setDisplayText] = useState('');

    useEffect(() => {
        setDisplayText('');
        let currentLength = 0;
        const timer = setInterval(() => {
            currentLength++;
            setDisplayText(text.substring(0, currentLength));
            if (currentLength >= text.length) {
                clearInterval(timer);
            }
        }, 35);
        return () => clearInterval(timer);
    }, [text]);

    return (
        <span className="text-lg md:text-xl font-black text-slate-800 leading-relaxed tracking-wide">
            {displayText}
            <span className="animate-pulse text-hanlin font-normal ml-1">|</span>
        </span>
    );
};

const Mascot = ({ type, isGenerating }) => {
    const [error, setError] = useState(false);
    const getDriveUrl = (id) => id ? `https://lh3.googleusercontent.com/d/${id}` : "";

    let src = "";
    if (type === 'hi') src = getDriveUrl(DRIVE_IDS.hi);
    else if (type === 'stand') src = getDriveUrl(DRIVE_IDS.stand);
    else src = getDriveUrl(DRIVE_IDS.fly);

    return (
        <div className="relative w-full h-full flex items-center justify-center">
            <div className="absolute inset-0 m-auto w-[280px] h-[280px] bg-hanlin-light/50 rounded-full animate-pulse-soft mix-blend-multiply blur-xl"></div>
            <div className="absolute inset-0 m-auto w-[360px] h-[360px] border-2 border-hanlin-light/40 rounded-full"></div>
            <div className="absolute inset-0 m-auto w-[420px] h-[420px] border border-slate-100 rounded-full"></div>
            <div className="absolute bottom-6 w-48 h-8 bg-hanlin/10 rounded-[100%] blur-xl"></div>

            {!error && src ? (
                <img
                    src={src}
                    alt="AI 備課助手"
                    className={`max-w-full max-h-[380px] object-contain drop-shadow-2xl z-10 ${isGenerating ? 'animate-bounce-soft' : 'animate-float'}`}
                    onError={() => setError(true)}
                />
            ) : (
                <div className="flex flex-col items-center justify-center text-slate-400 animate-float z-10 bg-white/50 p-8 rounded-full backdrop-blur-sm">
                    <LucideIcon name="bot" size={100} className="text-slate-300" />
                    <div className="mt-4 font-bold text-slate-500">圖片載入中</div>
                </div>
            )}
        </div>
    );
};

// ==========================================
// 主應用程式
// ==========================================

const App = () => {
    const [step, setStep] = useState(1);
    const [selections, setSelections] = useState({ level: null, subject: null, grade: null, unit: null });
    const [isGenerating, setIsGenerating] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const handleSelect = (key, value) => {
        setSelections(prev => ({ ...prev, [key]: value }));
        if (step < 5) setStep(step + 1);
    };

    const goBack = () => {
        if (step > 1) {
            setStep(step - 1);
        }
    };

    const handleGenerate = () => {
        setIsGenerating(true);
        setTimeout(() => { setIsGenerating(false); setShowSuccess(true); }, 2500);
    };

    const enterWorkspace = () => {
        const currentSelectionKey = `${selections.level}_${selections.subject}_${selections.grade}_${selections.unit}`;
        const targetUrl = GEM_LINKS[currentSelectionKey] || GEM_LINKS["default"];
        window.open(targetUrl, '_blank');
        setShowSuccess(false);
        setStep(1);
        setSelections({ level: null, subject: null, grade: null, unit: null });
    };

    const getStepTitle = () => {
        switch (step) {
            case 1: return '老師您好！我是您的專屬 AI 備課助手，請先選擇「學制」。';
            case 2: return '太棒了！接下來，請問今天要為哪個「科目」備課呢？';
            case 3: return '好的，正在為您載入 114 下學期教材... 請選擇「年級」。';
            case 4: return '最後一步囉！請選擇您要生成的「單元」內容。';
            case 5: return '一切準備就緒！隨時可以讓 AI 為您生成專屬備課內容。';
            default: return '';
        }
    };

    // 智慧判斷年級列表：國小「自然」或「社會」自動過濾掉一二年級
    let currentGrades = [];
    if (selections.level) {
        currentGrades = DATA.grades[selections.level];
        if (selections.level === '國小' && (selections.subject === '自然' || selections.subject === '社會')) {
            currentGrades = ['三年級 (114下)', '四年級 (114下)', '五年級 (114下)', '六年級 (114下)'];
        }
    }

    return (
        <div className="min-h-screen flex flex-col relative overflow-hidden">
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-hanlin-light rounded-full blur-[120px] pointer-events-none opacity-60"></div>

            <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200/60 py-5 px-8 md:px-12 flex items-center justify-between sticky top-0 z-40">
                <div className="flex items-center gap-4">
                    <div className="bg-hanlin text-white p-2.5 rounded-[14px] shadow-lg shadow-hanlin/20">
                        <LucideIcon name="sparkles" size={26} />
                    </div>
                    <div className="flex flex-col">
                        <h1 className="text-2xl font-black tracking-wider text-slate-800">翰林AI備課助手</h1>
                        <span className="text-[11px] font-bold text-hanlin tracking-widest uppercase">Intelligent Teaching Assistant</span>
                    </div>
                </div>
                <div className="hidden md:flex items-center gap-2 bg-hanlin-surface px-4 py-1.5 rounded-full border border-hanlin/10 text-sm font-bold text-hanlin">
                    <div className="w-2 h-2 rounded-full bg-hanlin animate-pulse"></div>
                    114下學期 備課資料庫已連線
                </div>
            </header>

            <main className="flex-grow flex flex-col relative z-10">
                <div className="main-container glass-panel">

                    <div className="w-full md:w-[40%] xl:w-[35%] p-8 lg:p-12 flex flex-col items-center justify-center relative border-b md:border-b-0 md:border-r border-slate-200/60 bg-white/40">
                        <div className="bg-white p-8 rounded-[2rem] rounded-bl-none shadow-xl shadow-slate-200/50 mb-10 relative w-full max-w-[360px] border border-slate-100">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="bg-hanlin-light text-hanlin p-1.5 rounded-lg">
                                    <LucideIcon name="message-square" size={16} />
                                </div>
                                <span className="text-sm font-bold text-hanlin">AI 備課助手提示</span>
                            </div>
                            <div className="min-h-[80px] flex items-center">
                                {isGenerating ? (
                                    <span className="text-lg md:text-xl font-black text-slate-800 leading-relaxed tracking-wide">正在為您彙整豐富的教材，請稍候...</span>
                                ) : (
                                    <AssistantMessage text={getStepTitle()} />
                                )}
                            </div>
                            <div className="absolute -bottom-4 left-8 w-8 h-8 bg-white transform rotate-45 border-r border-b border-slate-100"></div>
                        </div>

                        <div className="w-full h-[320px] flex items-center justify-center relative">
                            <Mascot type={isGenerating ? 'fly' : (step === 1 ? 'hi' : 'stand')} isGenerating={isGenerating} />
                        </div>
                    </div>

                    <div className="w-full md:w-[60%] xl:w-[65%] p-8 md:p-12 lg:p-16 flex flex-col items-center relative overflow-y-auto custom-scrollbar">
                        <div className="w-full max-w-5xl flex flex-col flex-grow relative">

                            <div className="flex items-center justify-between mb-12 relative px-4">
                                <span className="absolute -top-8 left-4 text-sm font-black text-slate-400 tracking-widest">STEP {step} / 5</span>
                                <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-1.5 bg-slate-100 rounded-full -z-10"></div>
                                <div className="absolute left-8 top-1/2 -translate-y-1/2 h-1.5 bg-hanlin transition-all duration-700 rounded-full -z-10" style={{ width: `calc(${((step - 1) / 4) * 100}% - 1rem)` }}></div>

                                {[1, 2, 3, 4, 5].map(i => (
                                    <div key={i} className={`w-10 h-10 rounded-full flex items-center justify-center font-black transition-all duration-500 border-4 ${step >= i ? 'bg-hanlin border-white text-white shadow-lg scale-110' : 'bg-white border-slate-100 text-slate-300'}`}>
                                        {step > i ? <LucideIcon name="check" size={20} /> : i}
                                    </div>
                                ))}
                            </div>

                            <div className="h-10 mb-4">
                                {step > 1 && !isGenerating && (
                                    <button onClick={goBack} className="text-slate-500 hover:text-hanlin font-bold flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-hanlin-surface transition-all">
                                        <LucideIcon name="arrow-left" size={18} /> 返回上一頁
                                    </button>
                                )}
                            </div>

                            <div className="flex-grow relative overflow-visible mt-2">
                                {/* Step 1: 選擇學制 */}
                                {step === 1 && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 animate-fade-in">
                                        {DATA.levels.map(lvl => (
                                            <button key={lvl.id} onClick={() => handleSelect('level', lvl.name)} className="premium-card group p-10 flex flex-col items-center">
                                                <div className="bg-slate-50 text-slate-400 p-6 rounded-[2rem] mb-6 group-hover:bg-hanlin group-hover:text-white transition-colors duration-300">
                                                    <LucideIcon name={lvl.icon} size={64} />
                                                </div>
                                                <span className="text-3xl font-black text-slate-800 tracking-wide mb-2">{lvl.name}</span>
                                                <span className="text-base font-bold text-slate-400 group-hover:text-hanlin transition-colors">{lvl.desc}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Step 2: 選擇科目 */}
                                {step === 2 && selections.level && (
                                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                                        {DATA.subjects[selections.level].map(subj => (
                                            <button key={subj.name} onClick={() => handleSelect('subject', subj.name)} className="premium-card group p-8 flex flex-col items-center">
                                                <div className="text-slate-300 group-hover:text-hanlin transition-all duration-300 group-hover:scale-110 mb-4 drop-shadow-sm">
                                                    <LucideIcon name={subj.icon} size={48} />
                                                </div>
                                                <span className="text-2xl font-black text-slate-800">{subj.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Step 3: 選擇年級 */}
                                {step === 3 && selections.level && (
                                    <div className="grid grid-cols-1 gap-4 animate-fade-in overflow-y-auto pr-3 custom-scrollbar max-h-[380px]">
                                        {currentGrades.map(grade => (
                                            <button key={grade} onClick={() => handleSelect('grade', grade)} className="premium-card group p-6 flex justify-between items-center">
                                                <span className="text-xl font-black text-slate-700 flex items-center gap-4">
                                                    <div className="bg-hanlin-light p-2 rounded-lg text-hanlin"><LucideIcon name="graduation-cap" size={24} /></div>
                                                    {grade}
                                                </span>
                                                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-50 text-slate-400 group-hover:bg-hanlin group-hover:text-white transition-all">
                                                    <LucideIcon name="arrow-right" size={20} />
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Step 4: 選擇單元 */}
                                {step === 4 && (
                                    <div className="flex flex-col gap-4 animate-fade-in overflow-y-auto pr-3 custom-scrollbar max-h-[380px]">
                                        {getUnitsList(selections.level, selections.subject, selections.grade).map((unit, idx) => (
                                            <button key={unit} onClick={() => handleSelect('unit', unit)} className="premium-card group p-6 flex justify-between items-center">
                                                <div className="flex items-center gap-5 text-slate-800 font-black text-xl">
                                                    <span className="text-sm text-hanlin bg-hanlin-light px-3 py-1 rounded-md border border-hanlin/20">
                                                        {String(idx + 1).padStart(2, '0')}
                                                    </span>
                                                    {unit}
                                                </div>
                                                <LucideIcon name="plus-circle" size={28} className="text-slate-300 group-hover:text-hanlin transition-all" />
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Step 5: 確認與生成 */}
                                {step === 5 && (
                                    <div className="flex flex-col items-center animate-fade-in max-w-2xl mx-auto w-full">
                                        <div className="w-full bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm mb-10">
                                            <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                                                <LucideIcon name="clipboard-check" size={24} className="text-hanlin" />
                                                <h4 className="text-xl font-black text-slate-800">您的專屬備課需求</h4>
                                            </div>
                                            <div className="flex flex-col gap-3">
                                                {[
                                                    { label: '目標學制', val: selections.level },
                                                    { label: '備課科目', val: selections.subject },
                                                    { label: '授課年級', val: selections.grade },
                                                    { label: '目標單元', val: selections.unit }
                                                ].map((item, idx) => (
                                                    <div key={idx} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors">
                                                        <span className="text-slate-500 font-bold">{item.label}</span>
                                                        <span className="text-slate-900 font-black text-lg">{item.val}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <button onClick={handleGenerate} disabled={isGenerating} className="group relative w-full py-6 rounded-[2rem] text-2xl font-black text-white bg-hanlin shadow-xl shadow-hanlin/30 transition-all hover:bg-hanlin-dark hover:-translate-y-1 active:translate-y-0 disabled:bg-slate-400 disabled:shadow-none disabled:transform-none">
                                            <div className="flex items-center justify-center gap-3">
                                                {isGenerating ? (
                                                    <><LucideIcon name="loader-2" className="animate-spin" size={28} /> 正在為您準備專屬教材...</>
                                                ) : (
                                                    <><LucideIcon name="sparkles" size={28} /> 開始準備備課內容</>
                                                )}
                                            </div>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {showSuccess && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm px-4">
                    <div className="bg-white rounded-[3rem] p-12 max-w-lg w-full text-center shadow-2xl animate-fade-in border border-slate-100">
                        <div className="relative w-64 h-64 mx-auto mb-6 flex items-center justify-center">
                            <div className="absolute inset-0 bg-hanlin-light/50 rounded-full blur-2xl"></div>
                            <Mascot type="fly" />
                        </div>
                        <h3 className="text-4xl font-black text-slate-800 mb-4">教材準備完成！</h3>
                        <p className="text-xl text-slate-500 mb-10 font-bold leading-relaxed">
                            AI 備課助手已為您客製化豐富的內容。<br/>點擊下方按鈕，立即前往您的備課中心。
                        </p>
                        <button onClick={enterWorkspace} className="w-full py-5 bg-hanlin text-white rounded-2xl font-black text-2xl hover:bg-hanlin-dark transition-all shadow-lg shadow-hanlin/20">
                            進入備課中心
                        </button>
                    </div>
                </div>
            )}

            <footer className="text-center py-6 text-slate-400 text-sm font-bold tracking-widest bg-white/50 backdrop-blur-sm border-t border-slate-200/50">
                &copy; 2026 翰林出版事業股份有限公司
            </footer>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
