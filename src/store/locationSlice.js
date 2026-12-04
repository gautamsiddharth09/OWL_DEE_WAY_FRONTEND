import { createSlice } from '@reduxjs/toolkit';

const DEFAULT_LOCATION = {
  city: 'Katihar',
  area: 'Katihar, Bihar',
  lat: 25.5339,
  lng: 87.5714,
};
const stored = localStorage.getItem('odw_location');
const parsedStored = stored ? JSON.parse(stored) : null;
const isPreviousDefault = parsedStored?.city === 'Patna'
  && parsedStored?.area === 'Boring Road'
  && parsedStored?.lat === 25.6172
  && parsedStored?.lng === 85.146;
const initialLocation = !parsedStored || isPreviousDefault ? DEFAULT_LOCATION : parsedStored;

if (isPreviousDefault) {
  localStorage.setItem('odw_location', JSON.stringify(DEFAULT_LOCATION));
}

export const AREAS = [
  { name: 'Boring Road', lat: 25.6172, lng: 85.146 },
  { name: 'Kankarbagh', lat: 25.599, lng: 85.154 },
  { name: 'Bailey Road', lat: 25.612, lng: 85.123 },
  { name: 'Fraser Road', lat: 25.609, lng: 85.1376 },
  { name: 'Patliputra', lat: 25.621, lng: 85.108 },
  { name: 'Rajendra Nagar', lat: 25.604, lng: 85.16 },
];

const locationSlice = createSlice({
  name: 'location',
  initialState: initialLocation,
  reducers: {
    setLocation: (state, action) => {
      const next = { ...state, ...action.payload };
      localStorage.setItem('odw_location', JSON.stringify(next));
      return next;
    },
  },
});

export const { setLocation } = locationSlice.actions;
export default locationSlice.reducer;
