
import React from 'react';

import {
    MapContainer,
    TileLayer,
    CircleMarker,
    Popup
} from 'react-leaflet';

import 'leaflet/dist/leaflet.css';

// Места горных путешествий
const mountainPlaces = [
    {
        id: 1,
        name: 'Озеро Брайес',
        country: 'Италия',
        coordinates: [46.6944, 12.0850],
        description: 'Живописное горное озеро в Доломитовых Альпах.'
    },
    {
        id: 2,
        name: 'Гора Эльбрус',
        country: 'Россия',
        coordinates: [43.3499, 42.4453],
        description: 'Одна из самых известных вершин Кавказа.'
    },
    {
        id: 3,
        name: 'Гора Эверест',
        country: 'Непал',
        coordinates: [27.9881, 86.9250],
        description: 'Самая высокая вершина планеты.'
    },
    {
        id: 4,
        name: 'Банф',
        country: 'Канада',
        coordinates: [51.1784, -115.5708],
        description: 'Красивейшие горные пейзажи Скалистых гор.'
    }
];

function TravelMap() {
    return (
        <div className="travel-map">

            <MapContainer
                center={[35, 35]}
                zoom={2}
                minZoom={2}
                scrollWheelZoom={true}
                style={{ height: '100%', width: '100%' }}
            >

                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {mountainPlaces.map((place) => (

                    <CircleMarker
                        key={place.id}
                        center={place.coordinates}
                        radius={9}
                        pathOptions={{
                            color: '#294d3b',
                            fillColor: '#78a889',
                            fillOpacity: 0.9
                        }}
                    >

                        <Popup>
                            <strong>{place.name}</strong>
                            <br />
                            {place.country}
                            <br />
                            {place.description}
                        </Popup>

                    </CircleMarker>

                ))}

            </MapContainer>

        </div>
    );
}

export default TravelMap;
