import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import companyReducer from './slices/companySlice';
import customerReducer from './slices/customerSlice';
import supplierReducer from './slices/supplierSlice';
import itemsReducer from './slices/itemsSlice';
import invoiceReducer from './slices/invoiceSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    company: companyReducer,
    customer: customerReducer,
    supplier: supplierReducer,
    items: itemsReducer,
    invoices: invoiceReducer,
  },
});

export default store;
