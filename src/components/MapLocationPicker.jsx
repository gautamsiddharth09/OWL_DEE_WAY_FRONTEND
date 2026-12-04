import { useState } from 'react';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import markerUrl from 'leaflet/dist/images/marker-icon.png';
import markerRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadowUrl from 'leaflet/dist/images/marker-shadow.png';
import 'leaflet/dist/leaflet.css';
import { useDispatch, useSelector } from 'react-redux';
import { MapPin, Navigation, Search, X } from 'lucide-react';
import { setLocation } from '../store/locationSlice';

const markerIcon = new L.Icon({
  iconUrl: markerUrl,
  iconRetinaUrl: markerRetinaUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const describePlace = (result) => {
  const address = result.address || {};
  const area = address.suburb || address.neighbourhood || address.village || address.town || address.city_district || '';
  const city = address.city || address.town || address.village || address.county || address.state || '';
  return {
    area: area || result.name || result.display_name?.split(',')[0] || 'Selected location',
    city: city || '',
    pincode: address.postcode || '',
    label: result.display_name || '',
  };
};

const MapClickHandler = ({ onChoose }) => {
  useMapEvents({
    click(event) {
      onChoose(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
};

const MapLocationPicker = () => {
  const location = useSelector((state) => state.location);
  const dispatch = useDispatch();
  const locationLabel = location.area && location.city
    ? (location.area.toLowerCase().includes(location.city.toLowerCase())
      ? location.area
      : `${location.area}, ${location.city}`)
    : location.area || location.city || 'Choose location';
  const [open, setOpen] = useState(false);
  const [point, setPoint] = useState([location.lat, location.lng]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [mode, setMode] = useState('options');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [locationError, setLocationError] = useState('');

  const reverseGeocode = async (lat, lng) => {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
      { headers: { Accept: 'application/json' } }
    );
    if (!response.ok) throw new Error('Could not look up this address. The coordinates will still be saved.');
    return response.json();
  };

  const choosePoint = async (lat, lng, place) => {
    setPoint([lat, lng]);
    setResults([]);
    setError('');
    setLocationError('');
    setBusy(true);
    try {
      const details = place || await reverseGeocode(lat, lng);
      const described = describePlace(details);
      dispatch(setLocation({
        area: described.area,
        city: described.city,
        pincode: described.pincode,
        address: described.label,
        lat,
        lng,
      }));
    } catch (reason) {
      if (place) {
        const described = describePlace(place);
        dispatch(setLocation({ area: described.area, city: described.city, pincode: described.pincode, address: described.label, lat, lng }));
      } else {
        dispatch(setLocation({
          area: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          city: '',
          address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          lat,
          lng,
        }));
        setError(reason.message);
        setLocationError(reason.message);
      }
    } finally {
      setBusy(false);
    }
  };

  const searchPlaces = async (event) => {
    event.preventDefault();
    if (!query.trim()) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&q=${encodeURIComponent(query)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (!response.ok) throw new Error('Location search is unavailable. Try selecting a point on the map.');
      const places = await response.json();
      setResults(places);
      if (!places.length) setError('No matching places found.');
    } catch (reason) {
      setError(reason.message);
    } finally {
      setBusy(false);
    }
  };

  const selectPlace = async (place) => {
    await choosePoint(Number(place.lat), Number(place.lon), place);
    setOpen(false);
  };

  const detectLocation = () => {
    setError('');
    setLocationError('');
    if (!navigator.geolocation) {
      setError('Location detection is not supported by this browser.');
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        choosePoint(coords.latitude, coords.longitude).then(() => setOpen(false));
      },
      (reason) => {
        setBusy(false);
        const message = reason.code === 1
          ? 'Allow location permission in your browser, or choose a custom location.'
          : 'Could not detect your location. Choose a custom location instead.';
        setError(message);
        setLocationError(message);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  };

  return (
    <>
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setPoint([location.lat, location.lng]);
            setMode('options');
            setError('');
            setOpen(true);
          }}
          className="flex min-w-0 items-center gap-2 text-left"
          aria-label="Choose a custom delivery location"
        >
          <MapPin size={16} className="shrink-0 text-gold" />
          <span className="min-w-0">
            <span className="block text-[10px] uppercase tracking-wide text-brown/50">Deliver to</span>
            <span className="block max-w-[190px] truncate text-sm font-semibold text-brown">
              {locationLabel}
            </span>
          </span>
        </button>
      </div>
      {locationError && !open && <p className="mt-1 text-xs text-red-700">{locationError}</p>}
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3" role="dialog" aria-modal="true" aria-label="Choose delivery location">
          <div className={`w-full overflow-hidden rounded-2xl bg-white shadow-xl ${mode === 'options' ? 'max-w-lg' : 'max-w-3xl'}`}>
            <div className="flex items-start justify-between gap-3 p-4">
              <div>
                <h2 className="text-xl">Choose delivery location</h2>
                <p className="mt-1 text-xs text-ink/60">Use your current location or enter a custom address.</p>
              </div>
              <button type="button" className="rounded-full p-2 hover:bg-beige" onClick={() => setOpen(false)} aria-label="Close location picker">
                <X size={20} />
              </button>
            </div>
            {mode === 'options' ? (
              <div className="space-y-3 p-4">
                <button
                  type="button"
                  className="card flex w-full items-center gap-3 border border-beige p-4 text-left hover:bg-cream disabled:opacity-50"
                  onClick={detectLocation}
                  disabled={busy}
                >
                  <Navigation className="shrink-0 text-gold" />
                  <span>
                    <span className="block font-semibold text-brown">{busy ? 'Finding your location…' : 'Choose my current location'}</span>
                    <span className="mt-1 block text-xs text-ink/60">Use GPS and browser location permission</span>
                  </span>
                </button>
                <div className="card space-y-3 border border-beige p-4">
                  <label htmlFor="custom-location" className="block text-sm font-semibold text-brown">Enter a custom location</label>
                  <form className="flex gap-2" onSubmit={searchPlaces}>
                    <input
                      id="custom-location"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Enter area, city, address or PIN code"
                      aria-label="Search a custom delivery location"
                    />
                    <button className="btn-primary shrink-0" disabled={busy} aria-label="Search locations">
                      {busy ? 'Searching…' : <Search size={16} />}
                    </button>
                  </form>
                  <button
                    type="button"
                    className="text-left text-xs font-semibold text-brown underline"
                    onClick={() => {
                      setMode('custom');
                      setError('');
                    }}
                  >
                    Or choose directly on the map
                  </button>
                </div>
                {results.length > 0 && (
                  <div className="max-h-44 overflow-y-auto rounded-xl border border-beige">
                    {results.map((result) => (
                      <button
                        key={result.place_id}
                        type="button"
                        className="block w-full border-b border-beige px-4 py-3 text-left text-sm hover:bg-cream"
                        onClick={() => selectPlace(result)}
                      >
                        {result.display_name}
                      </button>
                    ))}
                  </div>
                )}
                {error && <p className="text-sm text-red-700">{error}</p>}
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 px-4 pb-3">
                  <button type="button" className="btn-outline shrink-0 px-3" onClick={() => setMode('options')}>Back</button>
                  <form className="flex min-w-0 flex-1 gap-2" onSubmit={searchPlaces}>
                    <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Type address, area, city or pincode" aria-label="Type a custom location" />
                    <button className="btn-primary shrink-0" disabled={busy} aria-label="Search"><Search size={16} /></button>
                  </form>
                </div>
                {results.length > 0 && (
                  <div className="max-h-36 overflow-y-auto border-y border-beige">
                    {results.map((result) => (
                      <button
                        key={result.place_id}
                        type="button"
                        className="block w-full border-b border-beige px-4 py-2 text-left text-sm hover:bg-cream"
                        onClick={() => selectPlace(result)}
                      >
                        {result.display_name}
                      </button>
                    ))}
                  </div>
                )}
                {error && <p className="px-4 pb-2 text-sm text-red-700">{error}</p>}
                <div className="h-[55vh] min-h-72 w-full">
                  <MapContainer center={point} zoom={14} scrollWheelZoom className="h-full w-full" key={`${point[0]}-${point[1]}`}>
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <MapClickHandler onChoose={choosePoint} />
                    <Marker position={point} icon={markerIcon} />
                  </MapContainer>
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <p className="text-xs text-ink/60">
                    {busy ? 'Looking up location…' : `${point[0].toFixed(5)}, ${point[1].toFixed(5)}`}
                  </p>
                  <button type="button" className="btn-primary" disabled={busy} onClick={() => setOpen(false)}>Confirm location</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default MapLocationPicker;
