import { combineReducers } from '@reduxjs/toolkit';
import adsReducer from './slices/adsSlice';

export const rootReducer = combineReducers({
    ads: adsReducer,
});