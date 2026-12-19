
import React, { useState } from 'react';

function AddPhotoButton({ onAddPhoto }) {

    const [isOpen, setIsOpen] = useState(false);

    const [title, setTitle] = useState('');
    const [country, setCountry] = useState('');
    const [category, setCategory] = useState('Альпы');
    const [date, setDate] = useState('');
    const [image, setImage] = useState('');

    const handleSubmit = (event) => {
        event.preventDefault();

        const newPhoto = {
            id: Date.now(),
            title,
            country,
            category,
            date,
            image
        };

        onAddPhoto(newPhoto);

        setTitle('');
        setCountry('');
        setCategory('Альпы');
        setDate('');
        setImage('');

        setIsOpen(false);
    };

    return (
        <div className="add-photo-wrapper">

            <button
                className="add-photo-button"
                onClick={() => setIsOpen(true)}
            >
                + Добавить фото
            </button>

            {isOpen && (

                <div className="modal-overlay">

                    <div className="modal-window">

                        <button
                            className="modal-close"
                            onClick={() => setIsOpen(false)}
                        >
                            ×
                        </button>

                        <h2>Новое путешествие</h2>

                        <p>Добавь фотографию своего горного приключения</p>

                        <form onSubmit={handleSubmit}>

                            <label>Название места</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(event) => setTitle(event.target.value)}
                                placeholder="Например, Маттерхорн"
                                required
                            />

                            <label>Страна</label>
                            <input
                                type="text"
                                value={country}
                                onChange={(event) => setCountry(event.target.value)}
                                placeholder="Например, Швейцария"
                                required
                            />

                            <label>Категория</label>
                            <select
                                value={category}
                                onChange={(event) => setCategory(event.target.value)}
                            >
                                <option value="Альпы">Альпы</option>
                                <option value="Кавказ">Кавказ</option>
                                <option value="Гималаи">Гималаи</option>
                                <option value="Скалистые горы">Скалистые горы</option>
                            </select>

                            <label>Дата путешествия</label>
                            <input
                                type="date"
                                value={date}
                                onChange={(event) => setDate(event.target.value)}
                                required
                            />

                            <label>Ссылка на фотографию</label>
                            <input
                                type="url"
                                value={image}
                                onChange={(event) => setImage(event.target.value)}
                                placeholder="https://example.com/photo.jpg"
                                required
                            />

                            <button
                                type="submit"
                                className="modal-submit"
                            >
                                Добавить фотографию
                            </button>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default AddPhotoButton;
