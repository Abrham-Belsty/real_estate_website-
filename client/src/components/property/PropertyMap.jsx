import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useEffect } from 'react';

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const goldIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function FitBounds({ positions }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length > 1) {
      map.fitBounds(positions, { padding: [50, 50] });
    } else if (positions.length === 1) {
      map.setView(positions[0], 14);
    }
  }, [positions, map]);
  return null;
}

// Single property map
export function SinglePropertyMap({ lat, lng, title }) {
  if (!lat || !lng) return (
    <div className="h-64 bg-navy-card rounded-xl flex items-center justify-center text-gray-500">
      Location not available
    </div>
  );

  return (
    <MapContainer center={[lat, lng]} zoom={14} className="h-64 rounded-xl z-0">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[lat, lng]} icon={goldIcon}>
        <Popup>{title}</Popup>
      </Marker>
    </MapContainer>
  );
}

// Multi-property search map
export function SearchMap({ properties, onPropertyClick }) {
  const validProperties = properties.filter(p => p.location?.coordinates?.lat && p.location?.coordinates?.lng);
  const positions = validProperties.map(p => [p.location.coordinates.lat, p.location.coordinates.lng]);
  const center = positions.length > 0 ? positions[0] : [9.0192, 38.7525]; // Addis Ababa default

  return (
    <MapContainer center={center} zoom={10} className="h-full w-full z-0">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {positions.length > 0 && <FitBounds positions={positions} />}
      {validProperties.map(property => (
        <Marker
          key={property._id}
          position={[property.location.coordinates.lat, property.location.coordinates.lng]}
          icon={goldIcon}
          eventHandlers={{ click: () => onPropertyClick?.(property) }}
        >
          <Popup>
            <div className="text-navy min-w-[180px]">
              {property.images?.[0] && (
                <img src={property.images[0]} alt={property.title} className="w-full h-24 object-cover rounded mb-2" />
              )}
              <p className="font-semibold text-sm">{property.title}</p>
              <p className="text-gold font-bold">{Number(property.price).toLocaleString()} ETB</p>
              <p className="text-xs text-gray-500">{property.propertyType} · {property.status?.replace('_', ' ')}</p>
              <a href={`/properties/${property._id}`} className="text-xs text-blue-600 hover:underline mt-1 block">View details →</a>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
