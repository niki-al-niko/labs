
import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.jsx';
import SearchBar from './components/SearchBar.jsx';
import CategoryTabs from './components/CategoryTabs.jsx';
import AddPhotoButton from './components/AddPhotoButton.jsx';
import TravelMap from './components/TravelMap.jsx';
// Демонстрационные фотографии горных путешествий
const initialPhotos = [
    {
        id: 1,
        title: 'Озеро Брайес',
        country: 'Италия',
        category: 'Альпы',
        date: '15.06.2026',
        image: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900'
    },
    {
        id: 2,
        title: 'Горные вершины Кавказа',
        country: 'Россия',
        category: 'Кавказ',
        date: '20.06.2026',
        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900'
    },
    {
        id: 3,
        title: 'Гималайские горы',
        country: 'Непал',
        category: 'Гималаи',
        date: '12.07.2026',
        image: 'https://images.unsplash.com/photo-1464278533981-50106e6176b1?w=900'
    },
    {
        id: 4,
        title: 'Долина среди Альп',
        country: 'Швейцария',
        category: 'Альпы',
        date: '18.07.2026',
        image: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=900'
    },
    {
        id: 5,
        title: 'Скалистые горы',
        country: 'Канада',
        category: 'Скалистые горы',
        date: '05.08.2026',
        image: 'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=900'
    },
    {
        id: 6,
        title: 'Горное озеро',
        country: 'Австрия',
        category: 'Альпы',
        date: '10.08.2026',
        image: 'https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=900'
    }
];

function App() {

    // Загрузка фотографий из localStorage
    const [photos, setPhotos] = useState(() => {
        const savedPhotos = localStorage.getItem('mountainPhotos');

        return savedPhotos
            ? JSON.parse(savedPhotos)
            : initialPhotos;
    });

    // Состояние поисковой строки
    const [search, setSearch] = useState('');

    // Активная категория
    const [activeCategory, setActiveCategory] = useState('Все фотографии');

    // Активный раздел меню
    const [activePage, setActivePage] = useState('Галерея');
    // Список избранных фотографий
    // Загрузка избранного из localStorage
    const [favorites, setFavorites] = useState(() => {
        const savedFavorites = localStorage.getItem('mountainFavorites');

        return savedFavorites
            ? JSON.parse(savedFavorites)
            : [];
    });
    // Сохранение фотографий при каждом изменении
    useEffect(() => {
        localStorage.setItem(
            'mountainPhotos',
            JSON.stringify(photos)
        );
    }, [photos]);
    // Сохранение избранного
    useEffect(() => {
        localStorage.setItem(
            'mountainFavorites',
            JSON.stringify(favorites)
        );
    }, [favorites]);

    // Добавление новой фотографии
    const handleAddPhoto = (newPhoto) => {
        setPhotos((previousPhotos) => [
            ...previousPhotos,
            newPhoto
        ]);
    };
    // Добавление или удаление фотографии из избранного
    const toggleFavorite = (photoId) => {
        setFavorites((previousFavorites) => {
            if (previousFavorites.includes(photoId)) {
                return previousFavorites.filter(
                    (id) => id !== photoId
                );
            }

            return [...previousFavorites, photoId];
        });
    };

    // Категории фотографий
    const categories = [
        'Все фотографии',
        'Альпы',
        'Кавказ',
        'Гималаи',
        'Скалистые горы'
    ];

    // Фильтрация фотографий
    const filteredPhotos = photos.filter((photo) => {

        const matchesSearch =
            photo.title.toLowerCase().includes(search.toLowerCase()) ||
            photo.country.toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
            activeCategory === 'Все фотографии' ||
            photo.category === activeCategory;

        return matchesSearch && matchesCategory;
    });

    // Количество фотографий в категории
    const getCategoryCount = (category) => {
        if (category === 'Все фотографии') {
            return photos.length;
        }

        return photos.filter(
            (photo) => photo.category === category
        ).length;
    };

    return (
        <div className="app">

            {/* Боковая панель */}
            <Sidebar
                activePage={activePage}
                setActivePage={setActivePage}
            />

            {/* Основная область */}
            <main className="main-content">

                {/* Верхняя панель */}
                <header className="topbar">
                    <div className="breadcrumb">
                        Главная / {activePage}
                    </div>

                    <div className="profile">
                        <span>Путешественник</span>
                        <div className="avatar">M</div>
                    </div>
                </header>

                {/* Заголовок страницы */}
                <section className="welcome-section">
                    <div>
                        <p className="eyebrow">МИР ГОРНЫХ ПУТЕШЕСТВИЙ</p>

                        <h1>
                            Открой для себя<br />
                            <span>красоту гор.</span>
                        </h1>

                        <p className="welcome-description">
                            Коллекция удивительных мест, горных маршрутов
                            и незабываемых моментов со всего мира.
                        </p>
                    </div>
                </section>

                {/* Поиск */}
                {activePage === 'Галерея' && (
                  <section className="gallery-section">
                    <div className="section-heading">
                        <div>
                            <h2>Мои путешествия</h2>
                            <p>Исследуй фотографии горных приключений</p>
                        </div>
                        <AddPhotoButton onAddPhoto={handleAddPhoto} />
                        

                        <span className="photo-total">
                            {photos.length} фотографий
                        </span>
                    </div>

                    <SearchBar
                        search={search}
                        setSearch={setSearch}
                    />

                    {/* Категории */}
                    <CategoryTabs
                        categories={categories}
                        activeCategory={activeCategory}
                        setActiveCategory={setActiveCategory}
                        getCategoryCount={getCategoryCount}
                    />

                    {/* Галерея фотографий */}
                    <div className="photo-grid">

                        {filteredPhotos.length > 0 ? (

                            filteredPhotos.map((photo) => (

                                <article className="photo-card" key={photo.id}>
                                  <button
                                      className={
                                          favorites.includes(photo.id)
                                              ? 'favorite-button favorite-active'
                                              : 'favorite-button'
                                      }
                                      onClick={() => toggleFavorite(photo.id)}
                                      aria-label="Добавить или удалить из избранного"
                                  >
                                      {favorites.includes(photo.id) ? '♥' : '♡'}
                                  </button>

                                    <img
                                        src={photo.image}
                                        alt={photo.title}
                                    />

                                    <div className="photo-info">
                                        <span className="photo-category">
                                            {photo.category}
                                        </span>

                                        <h3>{photo.title}</h3>

                                        <p>
                                            {photo.country} · {photo.date}
                                        </p>
                                    </div>

                                </article>

                            ))

                        ) : (

                            <div className="empty-state">
                                <h3>Фотографии не найдены</h3>
                                <p>
                                    Попробуйте изменить поисковый запрос
                                    или выбрать другую категорию.
                                </p>
                            </div>

                        )}

                    </div>

                </section>
                )}

                {activePage === 'Карта путешествий' && (
                    <section className="map-section">

                        <h2>Карта моих путешествий</h2>

                        <p>
                            Исследуй места, в которых находятся самые красивые горы мира.
                            Нажми на маркер, чтобы узнать подробности.
                        </p>

                        <TravelMap />

                    </section>
                )}

                
{activePage === 'Избранное' && (
    <section className="gallery-section">

        <div className="section-heading">
            <div>
                <h2>Избранные фотографии</h2>
                <p>Твои любимые горные путешествия</p>
            </div>

            <span className="photo-total">
                {favorites.length} фотографий
            </span>
        </div>

        <div className="photo-grid">

            {photos
                .filter((photo) => favorites.includes(photo.id))
                .map((photo) => (

                    <article className="photo-card" key={photo.id}>

                        <button
                            className="favorite-button favorite-active"
                            onClick={() => toggleFavorite(photo.id)}
                        >
                            ♥
                        </button>

                        <img
                            src={photo.image}
                            alt={photo.title}
                        />

                        <div className="photo-info">

                            <span className="photo-category">
                                {photo.category}
                            </span>

                            <h3>{photo.title}</h3>

                            <p>
                                {photo.country} · {photo.date}
                            </p>

                        </div>

                    </article>

                ))}

        </div>

        {favorites.length === 0 && (
            <div className="empty-state">
                <h3>Пока ничего нет в избранном</h3>
                <p>
                    Нажми на сердечко на любой фотографии,
                    чтобы добавить её сюда.
                </p>
            </div>
        )}

    </section>
)}


            </main>

        </div>
    );
}

export default App;
