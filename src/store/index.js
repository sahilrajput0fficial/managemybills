import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import companyReducer from './slices/companySlice';
import customerReducer from './slices/customerSlice';
import supplierReducer from './slices/supplierSlice';
import itemsReducer from './slices/itemsSlice';
import invoiceReducer from './slices/invoiceSlice';
import ledgerReducer from './slices/ledgerSlice';
import accountReducer from './slices/accountSlice';
import paymentReducer from './slices/paymentSlice';
import purchaseReducer from './slices/purchaseSlice';


export const store = configureStore({
  reducer: {
    auth: authReducer,
    company: companyReducer,
    customer: customerReducer,
    supplier: supplierReducer,
    items: itemsReducer,
    invoices: invoiceReducer,
    ledger: ledgerReducer,
    accounts: accountReducer,
    payments: paymentReducer,
    purchase: purchaseReducer,
  },

});

export default store;
