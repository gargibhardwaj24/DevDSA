import React, { useState, useMemo } from 'react';

function Dashboard({ questions, streak, sessionsCount, todayCount, onNavigate }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDifficulty, setSelectedDifficulty] = useState('All');
    const [selectedTopic, setSelectedTopic] = useState('All');

    const allTopics = useMemo(() => {
        const topics = new Set();
        questions.forEach(q => {
            if (q.topics) {
                q.topics.forEach(t => topics.add(t));
            }
        });
        return ['All', ...Array.from(topics).sort()];
    }, [questions]);

    const filteredQuestions = useMemo(() => {
        return questions.filter(q => {
            const matchesSearch = q.title.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesDiff = selectedDifficulty === 'All' || q.difficulty === selectedDifficulty;
            const matchesTopic = selectedTopic === 'All' || (q.topics && q.topics.includes(selectedTopic));
            return matchesSearch && matchesDiff && matchesTopic;
        });
    }, [questions, searchTerm, selectedDifficulty, selectedTopic]);

    const getMonthLabels = () => {
        const labels = [];
        const today = new Date();
        today.setHours(0,0,0,0);
        let lastMonthName = "";
        
        for (let c = 0; c < 12; c++) {
            const d = new Date(today);
            d.setDate(today.getDate() - (83 - c * 7));
            const monthName = d.toLocaleDateString('en-US', { month: 'short' });
            if (monthName !== lastMonthName) {
                labels.push({ text: monthName, colIndex: c });
                lastMonthName = monthName;
            }
        }
        return labels;
    };
    
    const getFormattedDate = () => {
        const date = new Date();
        return date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    };

    const radius = 50;
    const circumference = 2 * Math.PI * radius;
    const progressPercent = Math.min(todayCount / 3, 1);
    const strokeOffset = circumference - (progressPercent * circumference);

    let easy = 0, medium = 0, hard = 0;
    questions.forEach(q => {
        if (q.difficulty === 'Easy') easy++;
        else if (q.difficulty === 'Medium') medium++;
        else if (q.difficulty === 'Hard') hard++;
    });

    const total = questions.length;
    const pctEasy = total > 0 ? (easy / total) * 100 : 33.3;
    const pctMedium = total > 0 ? (medium / total) * 100 : 33.3;
    const pctHard = total > 0 ? (hard / total) * 100 : 33.4;

    const topicCounts = {};
    questions.forEach(q => {
        (q.topics || []).forEach(t => {
            topicCounts[t] = (topicCounts[t] || 0) + 1;
        });
    });
    const sortedTopics = Object.entries(topicCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4);

    const renderConsistencyGrid = () => {
        const gridCells = [];
        const dateCounts = {};
        
        questions.forEach(q => {
            const d = q.dateAdded;
            dateCounts[d] = (dateCounts[d] || 0) + 1;
        });

        const today = new Date();
        today.setHours(0,0,0,0);
        
        for (let i = 83; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            const dateStr = d.toLocaleDateString('en-CA');
            const count = dateCounts[dateStr] || 0;
            
            let level = 'level-0';
            if (count === 1) level = 'level-1';
            else if (count === 2) level = 'level-2';
            else if (count >= 3) level = 'level-3';

            const formattedDateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            const titleText = `${formattedDateStr}: ${count} question${count === 1 ? '' : 's'} added`;

            gridCells.push(
                <span 
                    key={dateStr}
                    className={`cal-cell ${level}`}
                    title={titleText}
                />
            );
        }
        return gridCells;
    };

    return (
        <section className="page-section">
            <header className="page-header">
                <div>
                    <h1 className="page-title">Welcome back, Developer</h1>
                    <p className="page-subtitle">{getFormattedDate()}</p>
                </div>
                <div className="header-widgets">
                    <div className="widget-badge secondary" style={{ 
                        borderColor: streak > 0 ? '#edd9a3' : 'var(--border)' 
                    }}>
                        <span>Streak: <strong style={{ color: streak > 0 ? '#d4930d' : 'inherit' }}>{streak}</strong> Days</span>
                        <span className="pulse-dot"></span>
                    </div>
                </div>
            </header>

            <div className="stats-grid">
                
                <div className="stats-card goal-card">
                    <div className="card-header">
                        <h3 className="card-title">Daily Practice Goal</h3>
                    </div>
                    <div className="goal-progress-wrapper">
                        <div className="circular-progress">
                            <svg className="progress-ring" width="110" height="110">
                                <circle 
                                    className="progress-ring-circle-bg" 
                                    stroke="#e2eff3" 
                                    strokeWidth="7" 
                                    fill="transparent" 
                                    r={radius} 
                                    cx="55" 
                                    cy="55"
                                />
                                <circle 
                                    className="progress-ring-circle" 
                                    stroke={todayCount >= 3 ? '#2eaa6f' : '#7cb8cc'}
                                    strokeWidth="7" 
                                    strokeDasharray={circumference} 
                                    strokeDashoffset={strokeOffset} 
                                    fill="transparent" 
                                    r={radius} 
                                    cx="55" 
                                    cy="55"
                                />
                            </svg>
                            <div className="progress-text">{Math.min(todayCount, 3)}/3</div>
                        </div>
                        <div className="goal-details">
                            <p className="goal-tagline" style={{ color: todayCount >= 3 ? '#2eaa6f' : 'inherit' }}>
                                {todayCount >= 3 ? 'Daily intake met! 🔥 Saved' : 'Intake incomplete'}
                            </p>
                            <p className="goal-subtext">Add at least 3 questions today to secure your daily streak.</p>
                            <div className="goal-checkmarks">
                                <span className={`checkmark-dot ${todayCount >= 1 ? 'completed' : ''}`}></span>
                                <span className={`checkmark-dot ${todayCount >= 2 ? 'completed' : ''}`}></span>
                                <span className={`checkmark-dot ${todayCount >= 3 ? 'completed' : ''}`}></span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="stats-card">
                    <div class="card-header">
                        <h3 class="card-title">Database Overview</h3>
                    </div>
                    <div className="metrics-row">
                        <div className="metric-item">
                            <span className="metric-label">Total Saved</span>
                            <span className="metric-value">{total}</span>
                        </div>
                        <div className="metric-item border-left">
                            <span className="metric-label">Practice Sessions</span>
                            <span className="metric-value">{sessionsCount}</span>
                        </div>
                    </div>
                    <div className="difficulty-bar">
                        <div className="diff-seg easy" style={{ width: `${pctEasy}%` }}></div>
                        <div className="diff-seg medium" style={{ width: `${pctMedium}%` }}></div>
                        <div className="diff-seg hard" style={{ width: `${pctHard}%` }}></div>
                    </div>
                    <div className="difficulty-legend">
                        <span className="legend-item"><span className="legend-dot easy"></span>Easy: <strong>{easy}</strong></span>
                        <span className="legend-item"><span class="legend-dot medium"></span>Medium: <strong>{medium}</strong></span>
                        <span className="legend-item"><span class="legend-dot hard"></span>Hard: <strong>{hard}</strong></span>
                    </div>
                </div>

                <div className="stats-card">
                    <div className="card-header">
                        <h3 className="card-title">Top Topics</h3>
                    </div>
                    <div className="topics-bars-container">
                        {sortedTopics.length > 0 ? (
                            sortedTopics.map(([topic, count]) => {
                                const maxCount = Math.max(...Object.values(topicCounts));
                                const pct = (count / maxCount) * 100;
                                return (
                                    <div className="topic-stat-item" key={topic}>
                                        <div className="topic-stat-header">
                                            <span className="topic-stat-label">{topic}</span>
                                            <span className="topic-stat-count">{count} problem{count === 1 ? '' : 's'}</span>
                                        </div>
                                        <div className="topic-progress-bar">
                                            <div className="topic-progress-fill" style={{ width: `${pct}%` }}></div>
                                        </div>
                                    </div>
                               );
                            })
                        ) : (
                            <p className="empty-placeholder">No questions added yet.</p>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid-two-column mt-24">
                <div className="stats-card calendar-card">
                    <div className="card-header">
                        <h3 className="card-title">Consistency Matrix</h3>
                        <span className="card-subtitle">Last 12 Weeks Practice Activity</span>
                    </div>
                    <div className="calendar-wrapper">
                        <div className="calendar-months" style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 12px)', gap: '4px', marginBottom: '6px' }}>
                            {Array.from({ length: 12 }).map((_, c) => {
                                const label = getMonthLabels().find(l => l.colIndex === c);
                                return (
                                    <span key={c} style={{ gridColumn: `${c + 1} / span 2`, gridRow: 1, overflow: 'visible', whiteSpace: 'nowrap', fontSize: '10px', color: 'var(--text-faint)', fontWeight: '600' }}>
                                        {label ? label.text : ''}
                                    </span>
                                );
                            })}
                        </div>
                        <div className="calendar-grid">
                            {renderConsistencyGrid()}
                        </div>
                        <div className="calendar-legend">
                            <span>Less</span>
                            <div className="legend-cells">
                                <span className="cal-cell level-0"></span>
                                <span class="cal-cell level-1"></span>
                                <span class="cal-cell level-2"></span>
                                <span class="cal-cell level-3"></span>
                            </div>
                            <span>More</span>
                        </div>
                    </div>
                </div>

                <div className="stats-card actions-card">
                    <div className="card-header">
                        <h3 className="card-title">Practice Controls</h3>
                    </div>
                    <div className="action-buttons-group">
                        <button 
                            className="btn btn-primary btn-lg w-full"
                            onClick={() => onNavigate('addQuestion')}
                        >
                            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                            </svg>
                            Add Today's Questions
                        </button>
                        <button 
                            className="btn btn-secondary btn-lg w-full"
                            onClick={() => onNavigate('practice')}
                            disabled={total < 3}
                        >
                            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polygon points="5 3 19 12 5 21 5 3"></polygon>
                            </svg>
                            Start Practice Session
                        </button>
                        {total < 3 && (
                            <div className="alert-box info-alert mt-16">
                                <svg className="icon alert-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <line x1="12" y1="16" x2="12" y2="12"></line>
                                    <line x1="12" y1="8" x2="12.01" y2="8"></line>
                                </svg>
                                <span>You need to add at least 3 questions in total to start practice. Currently saved: {total}.</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="stats-card mt-24">
                <div className="card-header" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
                    <div>
                        <h3 className="card-title">Problems Database</h3>
                        <p className="card-subtitle">Browse and filter your saved questions</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', flexGrow: 1, justifyContent: 'flex-end' }}>
                        <input 
                            type="text" 
                            className="form-input" 
                            placeholder="Search title..." 
                            value={searchTerm} 
                            onChange={(e) => setSearchTerm(e.target.value)} 
                            style={{ maxWidth: '200px', padding: '8px 12px', fontSize: '13px' }}
                        />
                        <select 
                            className="select-lang" 
                            value={selectedDifficulty} 
                            onChange={(e) => setSelectedDifficulty(e.target.value)}
                            style={{ padding: '8px 12px', fontSize: '13px' }}
                        >
                            <option value="All">All Levels</option>
                            <option value="Easy">Easy</option>
                            <option value="Medium">Medium</option>
                            <option value="Hard">Hard</option>
                        </select>
                        <select 
                            className="select-lang" 
                            value={selectedTopic} 
                            onChange={(e) => setSelectedTopic(e.target.value)}
                            style={{ padding: '8px 12px', fontSize: '13px', maxWidth: '150px' }}
                        >
                            <option value="All">All Topics</option>
                            {allTopics.filter(t => t !== 'All').map(t => (
                                <option key={t} value={t}>{t}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="table-container">
                    <table className="recent-table">
                        <thead>
                            <tr>
                                <th>Problem Name</th>
                                <th>Difficulty</th>
                                <th>Topics</th>
                                <th>Date Added</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredQuestions.length > 0 ? (
                                [...filteredQuestions].reverse().slice(0, 8).map(q => {
                                    const diffClass = q.difficulty === 'Easy' ? 'diff-easy' : q.difficulty === 'Medium' ? 'diff-medium' : 'diff-hard';
                                    return (
                                        <tr key={q.id}>
                                            <td><span className="problem-row-title">{q.title}</span></td>
                                            <td><span className={`badge ${diffClass}`}>{q.difficulty}</span></td>
                                            <td>
                                                <div className="recent-topics">
                                                    {q.topics.map(t => (
                                                        <span key={t} className="badge badge-outline">{t}</span>
                                                    ))}
                                                </div>
                                            </td>
                                            <td className="font-mono text-muted">{q.dateAdded}</td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="4" className="text-center py-20 text-muted">
                                        {questions.length > 0 
                                            ? "No problems match your current filter criteria." 
                                            : "No problems saved in the database yet. Click \"Add Today's Questions\" to get started."}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}

export default Dashboard;
