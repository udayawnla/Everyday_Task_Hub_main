import React from 'react';
import RoutineCard from './RoutineCard';

// Icon mapping for task categories
const CATEGORY_ICONS = {
    'morning': '🌅',
    'work': '💼',
    'cooking': '🍳',
    'exercise': '🏃',
    'family': '👨‍👩‍👧‍👦',
    'bedtime': '🌙',
    'study': '📚',
    'relax': '🧘',
    'shopping': '🛒',
    'cleaning': '🧹',
    'entertainment': '🎬',
    'music': '🎵',
    'default': '✨'
};

// Get icon based on task title/category
const getTaskIcon = (task) => {
    if (task.icon) return task.icon;
    
    const title = task.title?.toLowerCase() || '';
    const category = task.category?.toLowerCase() || '';
    
    for (const [key, icon] of Object.entries(CATEGORY_ICONS)) {
        if (title.includes(key) || category.includes(key)) {
            return icon;
        }
    }
    
    // Smart icon detection from title keywords
    if (title.includes('coffee') || title.includes('breakfast')) return '☕';
    if (title.includes('news') || title.includes('briefing')) return '📰';
    if (title.includes('yoga')) return '🧘‍♀️';
    if (title.includes('game') || title.includes('play')) return '🎮';
    if (title.includes('story') || title.includes('read')) return '📖';
    if (title.includes('grocery') || title.includes('shop')) return '🛒';
    if (title.includes('homework')) return '📝';
    
    return CATEGORY_ICONS.default;
};

const RoutineGrid = ({ tasks = [], activeUser, onRoutineSelect }) => {
    // Use tasks from hub, or show empty state
    const displayTasks = tasks.map(task => ({
        ...task,
        icon: getTaskIcon(task)
    }));

    return (
        <div style={{ marginTop: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0 }}>
                    📋 Hub Tasks
                    {activeUser?.name && (
                        <span style={{ 
                            fontSize: '0.8rem', 
                            color: 'var(--text-secondary)',
                            fontWeight: 'normal',
                            marginLeft: '0.5rem'
                        }}>
                            for {activeUser.name}
                        </span>
                    )}
                </h3>
                <span style={{ 
                    fontSize: '0.85rem', 
                    color: 'var(--accent-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    <span>🎤</span>
                    {displayTasks.length} tasks available
                </span>
            </div>

            {displayTasks.length === 0 ? (
                // Empty state - no tasks defined yet
                <div className="glass-panel" style={{
                    padding: '3rem 2rem',
                    textAlign: 'center',
                    border: '2px dashed rgba(59, 130, 246, 0.3)',
                    background: 'rgba(59, 130, 246, 0.05)'
                }}>
                    <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>📋</span>
                    <h4 style={{ margin: '0 0 0.5rem 0' }}>No tasks yet</h4>
                    <p style={{ margin: '0 0 1.5rem 0', color: 'var(--text-secondary)' }}>
                        Tasks are created when you interact with Alexa!
                    </p>
                    <div style={{
                        background: 'rgba(0,0,0,0.2)',
                        padding: '1rem',
                        borderRadius: '8px',
                        fontFamily: 'monospace',
                        fontSize: '0.9rem',
                        display: 'inline-block'
                    }}>
                        <p style={{ margin: '0 0 0.5rem 0', color: 'var(--accent-secondary)' }}>Try saying:</p>
                        <p style={{ margin: 0 }}>"Alexa, start my morning routine"</p>
                    </div>
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '1.5rem'
                }}>
                    {displayTasks.map((task, index) => (
                        <div key={task.id || index} className="animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                            <RoutineCard 
                                routine={{
                                    id: task.id,
                                    title: task.title,
                                    icon: task.icon,
                                    description: task.description,
                                    time: task.time,
                                    alexaCommand: task.alexaCommand
                                }} 
                                onClick={() => onRoutineSelect(task)} 
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* Voice command hint */}
            <div style={{ 
                marginTop: '1.5rem',
                padding: '0.75rem', 
                background: 'rgba(245, 158, 11, 0.1)',
                borderRadius: '8px',
                fontSize: '0.85rem',
                color: 'var(--accent-secondary)',
                textAlign: 'center'
            }}>
                <span style={{ marginRight: '0.5rem' }}>💡</span>
                Say "Alexa, start [task name]" to activate any task
            </div>
        </div>
    );
};

export default RoutineGrid;
