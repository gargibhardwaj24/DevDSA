import React, { useState, useEffect, useRef } from 'react';

function CodeEditor({ value, onChange, placeholder, disablePaste }) {
    const lineNumbersRef = useRef(null);
    const textareaRef = useRef(null);

    const lines = value.split('\n');
    const totalLines = Math.max(lines.length, 12);
    const lineNumbersArray = Array.from({ length: totalLines }, (_, i) => i + 1);

    const handleScroll = () => {
        if (textareaRef.current && lineNumbersRef.current) {
            lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
        }
    };

    useEffect(() => {
        handleScroll();
    }, [value]);

    return (
        <div className="code-editor-layout flex-grow">
            <div className="line-numbers-container" ref={lineNumbersRef}>
                {lineNumbersArray.map(num => (
                    <span key={num} className="line-number">{num}</span>
                ))}
            </div>
            <textarea
                ref={textareaRef}
                className="code-textarea-field"
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                onScroll={handleScroll}
                spellCheck="false"
                onPaste={(e) => {
                    if (disablePaste) {
                        e.preventDefault();
                        alert("Pasting is disabled for the optimal solution editor to encourage typing practice!");
                    }
                }}
            />
        </div>
    );
}

function PracticeSession({ questions, setSessionsCompleted, setPracticeHistory, onNavigate, getLocalDateString }) {
    const [shuffledProblems, setShuffledProblems] = useState([]);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [activeTab, setActiveTab] = useState('bf');
    const [elapsed, setElapsed] = useState(0);

    const [userBf, setUserBf] = useState('');
    const [userOpt, setUserOpt] = useState('');
    const [userCode, setUserCode] = useState('');
    
    const [responses, setResponses] = useState([]);
    const [selectedRating, setSelectedRating] = useState(null);

    useEffect(() => {
        if (questions.length >= 3) {
            const randomized = [...questions].sort(() => 0.5 - Math.random()).slice(0, 3);
            setShuffledProblems(randomized);
        }
    }, [questions]);

    useEffect(() => {
        const interval = setInterval(() => {
            setElapsed(prev => prev + 1);
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const formatTime = () => {
        const min = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const sec = (elapsed % 60).toString().padStart(2, '0');
        return `${min}:${sec}`;
    };

    if (shuffledProblems.length === 0) {
        return <div className="text-center py-20 text-muted">Loading randomized problems...</div>;
    }

    const currentProblem = shuffledProblems[currentIdx];

    const handleContinue = () => {
        if (activeTab === 'bf') {
            setActiveTab('opt');
        } else if (activeTab === 'opt') {
            setActiveTab('code');
        } else if (activeTab === 'code') {
            setActiveTab('compare');
        } else if (activeTab === 'compare') {
            submitAndNext();
        }
    };

    const handleBack = () => {
        if (activeTab === 'opt') {
            setActiveTab('bf');
        } else if (activeTab === 'code') {
            setActiveTab('opt');
        } else if (activeTab === 'compare') {
            setActiveTab('code');
            setSelectedRating(null);
        }
    };

    const handleRatingSelect = (rating) => {
        setSelectedRating(rating);
    };

    const submitAndNext = () => {
        const currentResponse = {
            bruteForce: userBf,
            optimalAlgo: userOpt,
            optimalCode: userCode,
            rating: selectedRating
        };

        const nextResponses = [...responses, currentResponse];
        setResponses(nextResponses);

        if (currentIdx < 2) {
            setCurrentIdx(prev => prev + 1);
            setActiveTab('bf');
            setSelectedRating(null);
            setUserBf('');
            setUserOpt('');
            setUserCode('');
        } else {
            setSessionsCompleted(prev => prev + 1);

            const sessionLog = {
                id: Date.now(),
                date: getLocalDateString(),
                problemsSolved: shuffledProblems.map(p => p.title),
                ratings: [...nextResponses].map(r => r.rating)
            };
            setPracticeHistory(prev => [...prev, sessionLog]);
            
            alert('Congratulations! You completed your randomized practice session. Streak and statistics updated.');
            onNavigate('dashboard');
        }
    };

    return (
        <section className="page-section">
            <header className="page-header justify-between items-center">
                <div className="flex-row items-center">
                    <h1 className="page-title">Randomized Practice</h1>
                    <span className="badge badge-primary ml-16" style={{ height: 'fit-content' }}>
                        Problem {currentIdx + 1} of 3
                    </span>
                </div>
                <div className="practice-meta">
                    <div className="practice-timer">Elapsed: {formatTime()}</div>
                    <button 
                        className="btn-link text-muted ml-20"
                        onClick={() => {
                            if (confirm('Quit practice session? All current session progress will be lost.')) {
                                onNavigate('dashboard');
                            }
                        }}
                    >
                        Quit Session
                    </button>
                </div>
            </header>

            <div className="stepper-flow-container">
                <div className="stepper-flow-line">
                    <div className="stepper-flow-line-fill" style={{ 
                        width: `${((['bf', 'opt', 'code', 'compare'].indexOf(activeTab)) / 3) * 100}%` 
                    }}></div>
                </div>
                {[
                    { id: 'bf', label: 'Brute Force' },
                    { id: 'opt', label: 'Optimal Algo' },
                    { id: 'code', label: 'Optimal Code' },
                    { id: 'compare', label: 'Self-Review' }
                ].map((step, idx) => {
                    const stepsArray = ['bf', 'opt', 'code', 'compare'];
                    const activeIndex = stepsArray.indexOf(activeTab);
                    const isActive = activeTab === step.id;
                    const isCompleted = activeIndex > idx;
                    return (
                        <div key={step.id} className={`stepper-flow-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                            <div className="stepper-flow-circle">
                                {isCompleted ? '✓' : idx + 1}
                            </div>
                            <span className="stepper-flow-text">{step.label}</span>
                        </div>
                    );
                })}
            </div>

            <div className="editor-grid">
                
                <div className="editor-panel">
                    <h3 className="panel-header">Problem Description</h3>
                    <div className="panel-body">
                        <div className="problem-tags-row mb-16" style={{ display: 'flex', gap: '8px' }}>
                            <span className={`badge ${
                                currentProblem.difficulty === 'Easy' ? 'diff-easy' : currentProblem.difficulty === 'Medium' ? 'diff-medium' : 'diff-hard'
                            }`}>
                                {currentProblem.difficulty}
                            </span>
                            {currentProblem.topics.map(t => (
                                <span key={t} className="badge badge-outline">{t}</span>
                            ))}
                        </div>
                        <div className="problem-body-content" style={{ whiteSpace: 'pre-wrap' }}>
                            {currentProblem.description}
                        </div>
                    </div>
                </div>

                <div className="editor-panel">
                    <h3 className="panel-header">
                        {activeTab === 'bf' && "Step 1: Explain Brute Force"}
                        {activeTab === 'opt' && "Step 2: Explain Optimal Strategy"}
                        {activeTab === 'code' && "Step 3: Write Optimal Implementation"}
                        {activeTab === 'compare' && "Step 4: Comparison & Self-Evaluation"}
                    </h3>

                    <div className="panel-body flex-column flex-grow" style={{ minHeight: '480px' }}>
                        
                        {activeTab === 'bf' && (
                            <div className="practice-step-pane active">
                                <h4 className="step-pane-title">Explain the Brute Force Approach</h4>
                                <p className="step-pane-sub text-muted mb-16">Outline the simple approach in text. Explain the logic, time complexity, and how it behaves (code is optional).</p>
                                <textarea 
                                    className="form-textarea practice-textarea" 
                                    placeholder="Explain your brute force logic here..."
                                    value={userBf}
                                    onChange={(e) => setUserBf(e.target.value)}
                                />
                            </div>
                        )}

                        {activeTab === 'opt' && (
                            <div className="practice-step-pane active">
                                <h4 className="step-pane-title">Explain the Optimal Algorithm</h4>
                                <p className="step-pane-sub text-muted mb-16">Explain how you can solve this problem optimally. Document the algorithm steps and target time/space complexities.</p>
                                <textarea 
                                    className="form-textarea practice-textarea" 
                                    placeholder="Explain the optimal approach, data structures used, and complexities..."
                                    value={userOpt}
                                    onChange={(e) => setUserOpt(e.target.value)}
                                />
                            </div>
                        )}

                        {activeTab === 'code' && (
                            <div className="practice-step-pane active">
                                <div className="flex-row justify-between items-center mb-8">
                                    <div>
                                        <h4 className="step-pane-title no-margin">Write the Optimal Code</h4>
                                        <p className="step-pane-sub text-muted">Implement the optimal solution in the code editor below.</p>
                                    </div>
                                    <span className="badge badge-outline">
                                        {(currentProblem.optimalCodeLang || 'Python').toUpperCase()}
                                    </span>
                                </div>
                                <CodeEditor 
                                    placeholder="# Write the optimal implementation here..."
                                    value={userCode}
                                    onChange={(e) => setUserCode(e.target.value)}
                                    disablePaste={true}
                                />
                            </div>
                        )}

                        {activeTab === 'compare' && (
                            <div className="practice-step-pane active">
                                <h4 className="step-pane-title mb-16">Comparison & Self-Evaluation</h4>
                                <div className="comparison-scrollable" style={{ maxHeight: '380px' }}>
                                    
                                    <div className="comp-box">
                                        <h5 className="comp-title">Brute Force Logic</h5>
                                        <div className="comp-split">
                                            <div className="comp-left">
                                                <span className="comp-badge-label">Your Response:</span>
                                                <div className="comp-text-bubble">{userBf || '(No response provided)'}</div>
                                            </div>
                                            <div className="comp-right">
                                                <span className="comp-badge-label success">Saved Solution:</span>
                                                <div className="comp-text-bubble saved">{currentProblem.bruteForceApproach}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="comp-box mt-16">
                                        <h5 className="comp-title">Optimal Algorithm</h5>
                                        <div className="comp-split">
                                            <div className="comp-left">
                                                <span className="comp-badge-label">Your Response:</span>
                                                <div className="comp-text-bubble">{userOpt || '(No response provided)'}</div>
                                            </div>
                                            <div className="comp-right">
                                                <span className="comp-badge-label success">Saved Solution:</span>
                                                <div className="comp-text-bubble saved">{currentProblem.optimalAlgorithm}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="comp-box mt-16">
                                        <h5 className="comp-title">Optimal Code Comparison</h5>
                                        <div className="comp-split">
                                            <div className="comp-left">
                                                <span className="comp-badge-label">Your Implementation:</span>
                                                <pre className="comp-code-pre">{userCode || '# No code written'}</pre>
                                            </div>
                                            <div className="comp-right">
                                                <span className="comp-badge-label success">Saved Optimal Code:</span>
                                                <pre className="comp-code-pre saved">{currentProblem.optimalCode}</pre>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        )}

                    </div>
                </div>

            </div>

            <footer className="form-footer mt-24">
                <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={handleBack}
                    disabled={activeTab === 'bf'}
                >
                    Back
                </button>
                
                {activeTab === 'compare' && (
                    <div className="practice-footer-center">
                        <span className="zone-label">Evaluate your recall accuracy:</span>
                        <div className="evaluation-options">
                            <button 
                                className={`eval-btn red ${selectedRating === 'forgot' ? 'selected' : ''}`}
                                onClick={() => handleRatingSelect('forgot')}
                            >
                                Forgot Completely
                            </button>
                            <button 
                                className={`eval-btn yellow ${selectedRating === 'practice' ? 'selected' : ''}`}
                                onClick={() => handleRatingSelect('practice')}
                            >
                                Need Practice
                            </button>
                            <button 
                                className={`eval-btn green ${selectedRating === 'recall' ? 'selected' : ''}`}
                                onClick={() => handleRatingSelect('recall')}
                            >
                                Perfect Recall
                            </button>
                        </div>
                    </div>
                )}

                <button 
                    type="button" 
                    className="btn btn-primary btn-glow"
                    onClick={handleContinue}
                    style={{ 
                        display: activeTab === 'compare' && !selectedRating ? 'none' : 'inline-flex' 
                    }}
                >
                    {activeTab === 'compare' ? (currentIdx === 2 ? 'Finish Session' : 'Submit & Next Problem') : 'Continue'}
                </button>
            </footer>
        </section>
    );
}

export default PracticeSession;
