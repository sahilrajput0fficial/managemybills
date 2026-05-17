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
import salesReturnReducer from './slices/salesReturnSlice';
import salesOrderReducer from './slices/salesOrderSlice';
import salesEstimateReducer from './slices/salesEstimateSlice';
import incomeExpensesReducer from './slices/incomeExpensesSlice';
import recycleBinReducer from './slices/recycleBinSlice';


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
    salesReturns: salesReturnReducer,
    salesOrders: salesOrderReducer,
    salesEstimates: salesEstimateReducer,
    incomeExpenses: incomeExpensesReducer,
    recycleBin: recycleBinReducer,
  },

});

export default store;
