import { lazy, Suspense } from 'react';

const MapLocationPicker = lazy(() => import('./MapLocationPicker'));

const LocationPicker = ({ compact = false }) => (
  <div className={compact ? '' : 'min-w-[180px]'}>
    <Suspense fallback={<span className="text-sm text-ink/60">Loading map…</span>}>
      <MapLocationPicker />
    </Suspense>
  </div>
);

export default LocationPicker;
