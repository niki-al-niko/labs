
import React from 'react';

function Sidebar({ activePage, setActivePage }) {
    return (
        <aside className="sidebar">

            <div className="logo">
                <span className="logo-icon">▲</span>
                <span>MountainView</span>
            </div>

            <div className="sidebar-section">
                <p className="sidebar-title">МЕНЮ</p>

                <button
                    className={activePage === 'Галерея' ? 'nav-item active' : 'nav-item'}
                    onClick={() => setActivePage('Галерея')}
                >
                    <span>▦</span> Галерея
                </button>

                <button
                    className={activePage === 'Карта путешествий' ? 'nav-item active' : 'nav-item'}
                    onClick={() => setActivePage('Карта путешествий')}
                >
                    <span>⌖</span> Карта путешествий
                </button>

                <button
                    className={activePage === 'Избранное' ? 'nav-item active' : 'nav-item'}
                    onClick={() => setActivePage('Избранное')}
                >
                    <span>♡</span> Избранное
                </button>
            </div>

            <div className="sidebar-bottom">
                <p>Открывай новые вершины!</p>
                <span>© 2026 MountainView</span>
            </div>

        </aside>
    );
}

export default Sidebar;
