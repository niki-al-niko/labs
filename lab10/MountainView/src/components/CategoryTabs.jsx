
import React from 'react';

function CategoryTabs({
    categories,
    activeCategory,
    setActiveCategory,
    getCategoryCount
}) {
    return (
        <div className="category-list">

            {categories.map((category) => (
                <button
                    key={category}
                    className={
                        activeCategory === category
                            ? 'category-button selected'
                            : 'category-button'
                    }
                    onClick={() => setActiveCategory(category)}
                >
                    {category}

                    <span>
                        {getCategoryCount(category)}
                    </span>
                </button>
            ))}

        </div>
    );
}

export default CategoryTabs;
