import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import AddQuestion from './components/AddQuestion';
import PracticeSession from './components/PracticeSession';
import Auth from './components/Auth';
import { supabase } from './supabaseClient';
import SpiralLoader from './components/SpiralLoader';

function App() {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);

    const [questions, setQuestions] = useState([]);
    const [sessionsCompleted, setSessionsCompleted] = useState(0);
    const [practiceHistory, setPracticeHistory] = useState([]);

    const [activePage, setActivePage] = useState('dashboard');
    const [currentStreak, setCurrentStreak] = useState(0);
    const [toasts, setToasts] = useState([]);

    const showToast = (message, type = 'info') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 4000);
    };

    useEffect(() => {
        const nativeAlert = window.alert;
        window.alert = (msg) => {
            let type = 'info';
            const lower = msg.toLowerCase();
            if (lower.includes('success') || lower.includes('congratulations') || lower.includes('migrated') || lower.includes('saved!')) {
                type = 'success';
            } else if (lower.includes('error') || lower.includes('fail') || lower.includes('please') || lower.includes('need') || lower.includes('disabled') || lower.includes('caution')) {
                type = 'warning';
            }
            showToast(msg, type);
        };
        return () => {
            window.alert = nativeAlert;
        };
    }, []);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (!session) {
            setQuestions([]);
            setSessionsCompleted(0);
            setPracticeHistory([]);
            return;
        }

        const fetchUserData = async () => {
            try {
                const { data: questionsData, error: qError } = await supabase
                    .from('questions')
                    .select('*')
                    .order('id', { ascending: true });
                
                if (qError) throw qError;

                const parsedQuestions = (questionsData || []).map(q => ({
                    id: q.id,
                    title: q.title,
                    difficulty: q.difficulty,
                    topics: q.topics,
                    description: q.description,
                    bruteForceApproach: q.brute_force_approach,
                    bruteForceCode: q.brute_force_code,
                    optimalAlgorithm: q.optimal_algorithm,
                    optimalCode: q.optimal_code,
                    optimalCodeLang: q.optimal_code_lang,
                    dateAdded: q.date_added
                }));

                const { data: historyData, error: hError } = await supabase
                    .from('practice_history')
                    .select('*')
                    .order('date', { ascending: true });
                
                if (hError) throw hError;

                const parsedHistory = (historyData || []).map(h => ({
                    id: h.id,
                    date: h.date,
                    problemsSolved: h.problems_solved,
                    ratings: h.ratings
                }));

                const localStoredQuestions = localStorage.getItem('devdsa_questions');
                const localQuestions = localStoredQuestions ? JSON.parse(localStoredQuestions) : [];
                
                if (localQuestions.length > 0) {
                    const migrateConfirm = confirm(
                        `We found ${localQuestions.length} offline questions stored on this browser. Do you want to sync/migrate them to your cloud account?`
                    );
                    if (migrateConfirm) {
                        const toInsert = localQuestions.map(q => ({
                            user_id: session.user.id,
                            title: q.title,
                            difficulty: q.difficulty,
                            topics: q.topics,
                            description: q.description,
                            brute_force_approach: q.bruteForceApproach,
                            brute_force_code: q.bruteForceCode,
                            optimal_algorithm: q.optimalAlgorithm,
                            optimal_code: q.optimalCode,
                            optimal_code_lang: q.optimalCodeLang || 'python',
                            date_added: q.dateAdded
                        }));

                        const { data: insertedData, error: insertError } = await supabase
                            .from('questions')
                            .insert(toInsert)
                            .select();

                        if (insertError) {
                            console.error("Migration error:", insertError);
                            alert("Failed to migrate some questions: " + insertError.message);
                        } else {
                            alert("Successfully migrated local questions to the cloud database!");
                            localStorage.removeItem('devdsa_questions');
                            localStorage.removeItem('devdsa_sessions_completed');
                            localStorage.removeItem('devdsa_practice_history');

                            const newlyInsertedParsed = (insertedData || []).map(q => ({
                                id: q.id,
                                title: q.title,
                                difficulty: q.difficulty,
                                topics: q.topics,
                                description: q.description,
                                bruteForceApproach: q.brute_force_approach,
                                bruteForceCode: q.brute_force_code,
                                optimalAlgorithm: q.optimal_algorithm,
                                optimalCode: q.optimal_code,
                                optimalCodeLang: q.optimal_code_lang,
                                dateAdded: q.date_added
                            }));
                            parsedQuestions.push(...newlyInsertedParsed);
                        }
                    } else {
                        if (confirm("Delete local offline data to prevent duplicates?")) {
                            localStorage.removeItem('devdsa_questions');
                            localStorage.removeItem('devdsa_sessions_completed');
                            localStorage.removeItem('devdsa_practice_history');
                        }
                    }
                }

                setQuestions(parsedQuestions);
                setPracticeHistory(parsedHistory);
                setSessionsCompleted(parsedHistory.length);
            } catch (error) {
                console.error("Fetch data error:", error);
                alert("Error loading your database: " + error.message);
            }
        };

        fetchUserData();
    }, [session]);

    useEffect(() => {
        calculateStreak();
    }, [questions]);

    const handleSaveQuestion = async (updatedQuestionsList) => {
        if (typeof updatedQuestionsList === 'function') {
            updatedQuestionsList = updatedQuestionsList(questions);
        }
        
        const newQ = updatedQuestionsList[updatedQuestionsList.length - 1];
        
        try {
            const { data, error } = await supabase
                .from('questions')
                .insert([{
                    user_id: session.user.id,
                    title: newQ.title,
                    difficulty: newQ.difficulty,
                    topics: newQ.topics,
                    description: newQ.description,
                    brute_force_approach: newQ.bruteForceApproach,
                    brute_force_code: newQ.bruteForceCode,
                    optimal_algorithm: newQ.optimalAlgorithm,
                    optimal_code: newQ.optimalCode,
                    optimal_code_lang: newQ.optimalCodeLang || 'python',
                    date_added: newQ.dateAdded
                }])
                .select();

            if (error) throw error;
            
            const dbQ = data[0];
            const parsedQ = {
                id: dbQ.id,
                title: dbQ.title,
                difficulty: dbQ.difficulty,
                topics: dbQ.topics,
                description: dbQ.description,
                bruteForceApproach: dbQ.brute_force_approach,
                bruteForceCode: dbQ.brute_force_code,
                optimalAlgorithm: dbQ.optimal_algorithm,
                optimalCode: dbQ.optimal_code,
                optimalCodeLang: dbQ.optimal_code_lang,
                dateAdded: dbQ.date_added
            };

            setQuestions(prev => [...prev, parsedQ]);
        } catch (error) {
            console.error("Error saving question:", error);
            alert("Error saving question to database: " + error.message);
        }
    };

    const handleSavePracticeHistory = async (updater) => {
        let sessionLog;
        if (typeof updater === 'function') {
            const temp = updater(practiceHistory);
            sessionLog = temp[temp.length - 1];
        } else {
            sessionLog = updater[updater.length - 1];
        }

        try {
            const { data, error } = await supabase
                .from('practice_history')
                .insert([{
                    user_id: session.user.id,
                    date: sessionLog.date,
                    problems_solved: sessionLog.problemsSolved,
                    ratings: sessionLog.ratings
                }])
                .select();

            if (error) throw error;

            const dbSession = data[0];
            const parsedSession = {
                id: dbSession.id,
                date: dbSession.date,
                problemsSolved: dbSession.problems_solved,
                ratings: dbSession.ratings
            };

            setPracticeHistory(prev => [...prev, parsedSession]);
            setSessionsCompleted(prev => prev + 1);
        } catch (error) {
            console.error("Error saving practice session:", error);
            alert("Error saving practice session to database: " + error.message);
        }
    };

    const getLocalDateString = () => {
        return new Date().toLocaleDateString('en-CA');
    };

    const calculateStreak = () => {
        if (questions.length === 0) {
            setCurrentStreak(0);
            return;
        }

        const dateCounts = {};
        questions.forEach(q => {
            const d = q.dateAdded;
            dateCounts[d] = (dateCounts[d] || 0) + 1;
        });

        const todayStr = getLocalDateString();
        const today = new Date(todayStr + 'T00:00:00');
        
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toLocaleDateString('en-CA');

        const addedToday = dateCounts[todayStr] || 0;
        const addedYesterday = dateCounts[yesterdayStr] || 0;

        if (addedToday < 3 && addedYesterday < 3) {
            setCurrentStreak(0);
            return;
        }

        let streak = 0;
        let checkDate = new Date(today);
        const todayValid = addedToday >= 3;
        const yesterdayValid = addedYesterday >= 3;

        if (!todayValid && yesterdayValid) {
            checkDate.setDate(checkDate.getDate() - 1);
        }

        while (true) {
            const checkStr = checkDate.toLocaleDateString('en-CA');
            const count = dateCounts[checkStr] || 0;
            if (count >= 3) {
                streak++;
                checkDate.setDate(checkDate.getDate() - 1);
            } else {
                break;
            }
        }

        setCurrentStreak(streak);
    };

    const navigateTo = (pageId) => {
        setActivePage(pageId);
    };

    const todayStr = getLocalDateString();
    const questionsAddedToday = questions.filter(q => q.dateAdded === todayStr).length;

    if (loading) {
        return <SpiralLoader />;
    }

    if (!session) {
        return <Auth />;
    }

    return (
        <div style={{ display: 'flex', width: '100%', minHeight: '100vh' }}>
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <svg className="icon icon-brand" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="16 18 22 12 16 6"></polyline>
                        <polyline points="8 6 2 12 8 18"></polyline>
                    </svg>
                    <span className="brand-text">DevDSA</span>
                </div>
                <nav className="sidebar-menu">
                    <button 
                        onClick={() => navigateTo('dashboard')}
                        className={`menu-item ${activePage === 'dashboard' ? 'active' : ''}`}
                    >
                        <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="3" y="3" width="7" height="9"></rect>
                            <rect x="14" y="3" width="7" height="5"></rect>
                            <rect x="14" y="12" width="7" height="9"></rect>
                            <rect x="3" y="16" width="7" height="5"></rect>
                        </svg>
                        <span>Dashboard</span>
                    </button>
                    <button 
                        onClick={() => navigateTo('addQuestion')}
                        className={`menu-item ${activePage === 'addQuestion' ? 'active' : ''}`}
                    >
                        <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="12" y1="5" x2="12" y2="19"></line>
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                        <span>Add Questions</span>
                    </button>
                    <button 
                        onClick={() => {
                            if (questions.length < 3) {
                                alert('You need to add at least 3 questions in total to start practice.');
                                return;
                            }
                            navigateTo('practice');
                        }}
                        className={`menu-item ${activePage === 'practice' ? 'active' : ''}`}
                        disabled={questions.length < 3}
                    >
                        <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polygon points="5 3 19 12 5 21 5 3"></polygon>
                        </svg>
                        <span>Practice Session</span>
                    </button>
                </nav>
                <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div className="streak-badge">
                        <span className="streak-icon">🔥</span>
                        <div className="streak-info">
                            <span className="streak-label">{currentStreak} Day Streak</span>
                            <span className="streak-sub">Keep it going!</span>
                        </div>
                    </div>
                    <button 
                        className="btn w-full"
                        onClick={async () => {
                            if (confirm('Are you sure you want to log out?')) {
                                await supabase.auth.signOut();
                            }
                        }}
                        style={{ padding: '10px 14px', fontSize: '13px', display: 'flex', justifyContent: 'center', background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.25)' }}
                    >
                        <svg className="icon" style={{ marginRight: '8px', width: '16px', height: '16px' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                            <polyline points="16 17 21 12 16 7"></polyline>
                            <line x1="21" y1="12" x2="9" y2="12"></line>
                        </svg>
                        Log Out
                    </button>
                </div>
            </aside>

            <main className="main-layout">
                {activePage === 'dashboard' && (
                    <Dashboard 
                        questions={questions} 
                        streak={currentStreak}
                        sessionsCount={sessionsCompleted}
                        todayCount={questionsAddedToday}
                        onNavigate={navigateTo}
                    />
                )}
                
                {activePage === 'addQuestion' && (
                    <AddQuestion 
                        questions={questions}
                        setQuestions={handleSaveQuestion}
                        todayCount={questionsAddedToday}
                        onNavigate={navigateTo}
                        getLocalDateString={getLocalDateString}
                    />
                )}

                {activePage === 'practice' && (
                    <PracticeSession 
                        questions={questions}
                        setSessionsCompleted={() => {}}
                        setPracticeHistory={handleSavePracticeHistory}
                        onNavigate={navigateTo}
                        getLocalDateString={getLocalDateString}
                    />
                )}
            </main>
            {toasts.length > 0 && (
                <div className="toast-container">
                    {toasts.map(t => (
                        <div key={t.id} className={`toast toast-${t.type}`}>
                            <span>{t.message}</span>
                            <button onClick={() => setToasts(prev => prev.filter(item => item.id !== t.id))}>&times;</button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default App;
