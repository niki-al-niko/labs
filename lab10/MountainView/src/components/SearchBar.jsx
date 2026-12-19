
import React from 'react';

function SearchBar({ search, setSearch }) {
    return (
        <div className="search-container">

            <span>⌕</span>

            <input
                type="text"
                placeholder="Поиск по названию места или стране..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
            />

        </div>
    );
}

export default SearchBar;
