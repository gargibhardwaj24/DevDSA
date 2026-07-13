import React, { useState, useRef, useEffect } from 'react';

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
        <div className="code-editor-layout">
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

const TOPIC_OPTIONS = [
    "Arrays", "Strings", "Linked Lists", "Trees/Graphs", "Recursion",
    "Dynamic Programming", "Binary Search", "Two Pointers", "Sorting/Searching", "Stacks/Queues"
];

function AddQuestion({ questions, setQuestions, todayCount, onNavigate, getLocalDateString }) {
    const [title, setTitle] = useState('');
    const [difficulty, setDifficulty] = useState('Easy');
    const [selectedTopics, setSelectedTopics] = useState(new Set());
    const [description, setDescription] = useState('');
    const [availableTopics, setAvailableTopics] = useState(() => {
        const topicsSet = new Set([
            "Arrays", "Strings", "Linked Lists", "Trees/Graphs", "Recursion",
            "Dynamic Programming", "Binary Search", "Two Pointers", "Sorting/Searching", "Stacks/Queues"
        ]);
        questions.forEach(q => {
            if (q.topics) {
                q.topics.forEach(t => topicsSet.add(t));
            }
        });
        return Array.from(topicsSet);
    });
    const [newTagInput, setNewTagInput] = useState('');

    const handleAddCustomTag = () => {
        const trimmed = newTagInput.trim();
        if (!trimmed) return;
        if (!availableTopics.includes(trimmed)) {
            setAvailableTopics(prev => [...prev, trimmed]);
        }
        const nextSelected = new Set(selectedTopics);
        nextSelected.add(trimmed);
        setSelectedTopics(nextSelected);
        setNewTagInput('');
    };
    
    const [bruteDesc, setBruteDesc] = useState('');
    const [hasBruteCode, setHasBruteCode] = useState(false);
    const [bruteCode, setBruteCode] = useState('');

    const [optimalDesc, setOptimalDesc] = useState('');
    const [optimalCode, setOptimalCode] = useState('');
    const [optimalLang, setOptimalLang] = useState('python');

    const currentStep = todayCount + 1;

    const handleTopicToggle = (topic) => {
        const next = new Set(selectedTopics);
        if (next.has(topic)) {
            next.delete(topic);
        } else {
            next.add(topic);
        }
        setSelectedTopics(next);
    };

    const saveQuestion = (finishAfterSave = false) => {
        if (!title.trim()) {
            alert('Please enter a question title.');
            return false;
        }
        if (selectedTopics.size === 0) {
            alert('Please select at least one topic tag.');
            return false;
        }
        if (!description.trim()) {
            alert('Please enter a problem description.');
            return false;
        }
        if (!bruteDesc.trim()) {
            alert('Please explain the brute force approach.');
            return false;
        }
        if (!optimalDesc.trim()) {
            alert('Please explain the optimal algorithm.');
            return false;
        }
        if (!optimalCode.trim()) {
            alert('Please write the optimal code.');
            return false;
        }

        const newQuestion = {
            id: Date.now(),
            title: title.trim(),
            difficulty: difficulty,
            topics: Array.from(selectedTopics),
            description: description.trim(),
            bruteForceApproach: bruteDesc.trim(),
            bruteForceCode: hasBruteCode ? bruteCode.trim() : null,
            optimalAlgorithm: optimalDesc.trim(),
            optimalCode: optimalCode.trim(),
            optimalCodeLang: optimalLang,
            dateAdded: getLocalDateString()
        };

        const updatedQuestions = [...questions, newQuestion];
        setQuestions(updatedQuestions);

        const newTodayCount = todayCount + 1;

        if (finishAfterSave || newTodayCount >= 3) {
            alert(`Question saved successfully! Daily intake of ${newTodayCount} question${newTodayCount === 1 ? '' : 's'} logged.`);
            onNavigate('dashboard');
        } else {
            alert(`Saved! You've completed ${newTodayCount}/3 questions today. Load the next one.`);
            clearForm();
        }
        return true;
    };

    const clearForm = () => {
        setTitle('');
        setDifficulty('Easy');
        setSelectedTopics(new Set());
        setDescription('');
        setBruteDesc('');
        setHasBruteCode(false);
        setBruteCode('');
        setOptimalDesc('');
        setOptimalCode('');
        setOptimalLang('python');
    };

    return (
        <section className="page-section">
            <header className="page-header flex-column">
                <div className="flex-row w-full justify-between items-center">
                    <div>
                        <h1 className="page-title">Add New DSA Question</h1>
                        <p className="page-subtitle">Build your personalized repository of problems</p>
                    </div>
                    <div className="stepper-indicator">
                        <span className="stepper-label">Daily Goal Intake:</span>
                        <div className="stepper-dots">
                            <span className={`step-dot ${todayCount >= 1 ? 'completed' : currentStep === 1 ? 'active' : ''}`}></span>
                            <span className={`step-dot ${todayCount >= 2 ? 'completed' : currentStep === 2 ? 'active' : ''}`}></span>
                            <span className={`step-dot ${todayCount >= 3 ? 'completed' : currentStep === 3 ? 'active' : ''}`}></span>
                        </div>
                        <span className="stepper-text">Question {Math.min(currentStep, 3)} of 3</span>
                    </div>
                </div>
                
                <div className="alert-box warning-alert w-full mt-16">
                    <svg className="icon alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                        <line x1="12" y1="9" x2="12" y2="13"></line>
                        <line x1="12" y1="17" x2="12.01" y2="17"></line>
                    </svg>
                    <span><strong>Streak Safeguard:</strong> Add a minimum of 3 questions today to maintain your daily streak. For brute force, writing code is optional, but for the optimal solution, explaining the algorithm and writing code is required.</span>
                </div>
            </header>

            <div className="editor-grid mt-24">
                
                <div className="editor-panel">
                    <h3 className="panel-header">Problem Details</h3>
                    <div className="panel-body">
                        
                        <div className="form-group">
                            <label className="form-label">Question Title</label>
                            <input 
                                type="text" 
                                className="form-input" 
                                placeholder="e.g. Reverse Linked List"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Difficulty</label>
                            <div className="difficulty-toggle-group">
                                <button 
                                    className={`diff-btn easy ${difficulty === 'Easy' ? 'active-easy' : ''}`}
                                    type="button"
                                    onClick={() => setDifficulty('Easy')}
                                >
                                    <span>Easy</span>
                                </button>
                                <button 
                                    className={`diff-btn medium ${difficulty === 'Medium' ? 'active-medium' : ''}`}
                                    type="button"
                                    onClick={() => setDifficulty('Medium')}
                                >
                                    <span>Medium</span>
                                </button>
                                <button 
                                    className={`diff-btn hard ${difficulty === 'Hard' ? 'active-hard' : ''}`}
                                    type="button"
                                    onClick={() => setDifficulty('Hard')}
                                >
                                    <span>Hard</span>
                                </button>
                            </div>
                        </div>

                         <div className="form-group">
                             <label className="form-label">Topic Tags</label>
                             <div className="topic-chip-selector" style={{ marginBottom: '10px' }}>
                                 {availableTopics.map(topic => {
                                     const isSelected = selectedTopics.has(topic);
                                     return (
                                         <button 
                                             key={topic}
                                             type="button" 
                                             className={`topic-chip ${isSelected ? 'selected' : ''}`}
                                             onClick={() => handleTopicToggle(topic)}
                                         >
                                             {topic}
                                         </button>
                                     );
                                 })}
                             </div>
                             <div style={{ display: 'flex', gap: '8px' }}>
                                 <input
                                     type="text"
                                     placeholder="Add custom tag..."
                                     value={newTagInput}
                                     onChange={(e) => setNewTagInput(e.target.value)}
                                     style={{
                                         flexGrow: 1,
                                         padding: '8px 12px',
                                         fontSize: '13px',
                                         border: '1px solid var(--border)',
                                         borderRadius: 'var(--radius)',
                                         outline: 'none',
                                         background: '#fff',
                                         color: 'var(--text)'
                                     }}
                                     onKeyDown={(e) => {
                                         if (e.key === 'Enter') {
                                             e.preventDefault();
                                             handleAddCustomTag();
                                         }
                                     }}
                                 />
                                 <button
                                     type="button"
                                     onClick={handleAddCustomTag}
                                     className="btn btn-secondary"
                                     style={{ padding: '8px 14px', fontSize: '13px' }}
                                 >
                                     + Add
                                 </button>
                             </div>
                         </div>

                        <div className="form-group">
                            <label className="form-label">Problem Statement / Link</label>
                            <textarea 
                                className="form-textarea" 
                                placeholder="Paste the problem description, test cases, or link from LeetCode..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>

                    </div>
                </div>

                <div className="editor-panel">
                    <h3 className="panel-header">Solutions & Approaches</h3>
                    <div className="panel-body">
                        
                        <div className="section-container">
                            <h4 className="section-title" style={{ marginBottom: '8px', color: 'var(--text)' }}>Brute Force Approach</h4>
                            <div className="form-group">
                                <label className="form-label">Brute Force Explanation (Required)</label>
                                <textarea 
                                    className="form-textarea height-small" 
                                    placeholder="Describe the naive approach logic (e.g. double loops, extra space)..."
                                    value={bruteDesc}
                                    onChange={(e) => setBruteDesc(e.target.value)}
                                />
                            </div>
                            <div className="checkbox-toggle-container">
                                <label className="checkbox-label">
                                    <input 
                                        type="checkbox" 
                                        checked={hasBruteCode}
                                        onChange={(e) => setHasBruteCode(e.target.checked)}
                                    />
                                    <span className="custom-checkbox"></span>
                                    <span>Add Brute Force Code (Optional)</span>
                                </label>
                            </div>
                            {hasBruteCode && (
                                <div className="form-group code-input-group mt-16">
                                    <label className="form-label">Brute Force Code</label>
                                    <CodeEditor 
                                        placeholder="# Write brute force code here..."
                                        value={bruteCode}
                                        onChange={(e) => setBruteCode(e.target.value)}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="section-container border-top mt-20 pt-20">
                            <h4 className="section-title" style={{ marginBottom: '8px', color: 'var(--text)' }}>Optimal Approach</h4>
                            <div className="form-group">
                                <label className="form-label">Explain Optimal Algorithm & Complexity (Required)</label>
                                <textarea 
                                    className="form-textarea height-small" 
                                    placeholder="Explain the optimal strategy, hash map logic, and time/space complexity..."
                                    value={optimalDesc}
                                    onChange={(e) => setOptimalDesc(e.target.value)}
                                />
                            </div>
                            <div className="form-group code-input-group mt-16">
                                <div className="flex-row justify-between items-center mb-8">
                                    <label className="form-label no-margin">Optimal Implementation Code (Required)</label>
                                    <select 
                                        className="select-lang" 
                                        value={optimalLang}
                                        onChange={(e) => setOptimalLang(e.target.value)}
                                    >
                                        <option value="python">Python</option>
                                        <option value="cpp">C++</option>
                                        <option value="java">Java</option>
                                        <option value="javascript">JavaScript</option>
                                    </select>
                                </div>
                                <CodeEditor 
                                    placeholder="def solve(self, args):&#10;    # Write your optimal code here..."
                                    value={optimalCode}
                                    onChange={(e) => setOptimalCode(e.target.value)}
                                    disablePaste={true}
                                />
                            </div>
                        </div>

                    </div>
                </div>

            </div>

            <footer className="form-footer mt-24">
                <button 
                    type="button" 
                    className="btn btn-secondary"
                    onClick={() => {
                        if (confirm('Exit without saving? Unsaved changes will be lost.')) {
                            onNavigate('dashboard');
                        }
                    }}
                >
                    Cancel & Exit
                </button>
                <div className="footer-right">
                    {todayCount >= 2 && (
                        <button 
                            type="button" 
                            className="btn btn-outline mr-12"
                            onClick={() => saveQuestion(true)}
                        >
                            Save & Complete Intake
                        </button>
                    )}
                    <button 
                        type="button" 
                        className="btn btn-primary btn-glow"
                        onClick={() => saveQuestion(false)}
                    >
                        Save & Add Next ({todayCount}/3)
                    </button>
                </div>
            </footer>
        </section>
    );
}

export default AddQuestion;
