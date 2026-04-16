export const STATE_GST_CODES = {
  "Jammu and Kashmir": "01",
  "Himachal Pradesh": "02",
  "Punjab": "03",
  "Chandigarh": "04",
  "Uttarakhand": "05",
  "Haryana": "06",
  "Delhi": "07",
  "Rajasthan": "08",
  "Uttar Pradesh": "09",
  "Bihar": "10",
  "Sikkim": "11",
  "Arunachal Pradesh": "12",
  "Nagaland": "13",
  "Manipur": "14",
  "Mizoram": "15",
  "Tripura": "16",
  "Meghalaya": "17",
  "Assam": "18",
  "West Bengal": "19",
  "Jharkhand": "20",
  "Odisha": "21",
  "Chhattisgarh": "22",
  "Madhya Pradesh": "23",
  "Gujarat": "24",
  "Dadra and Nagar Haveli and Daman and Diu": "26",
  "Maharashtra": "27",
  "Karnataka": "29",
  "Goa": "30",
  "Lakshadweep": "31",
  "Kerala": "32",
  "Tamil Nadu": "33",
  "Puducherry": "34",
  "Andaman and Nicobar Islands": "35",
  "Telangana": "36",
  "Andhra Pradesh": "37",
  "Ladakh": "38"
};

export const getGSTCode = (stateName) => {
  if (!stateName) return "";
  const normalized = stateName.trim();
  return STATE_GST_CODES[normalized] || "";
};

/**
 * Determines if a transaction is intra-state (CGST+SGST) or inter-state (IGST)
 * @param {string} state1 - State of User/Company
 * @param {string} state2 - State of Customer/Place of Supply
 * @returns {boolean} - true if intra-state
 */
export const isIntraState = (state1, state2) => {
  if (!state1 || !state2) return true;
  const code1 = getGSTCode(state1);
  const code2 = getGSTCode(state2);
  if (!code1 || !code2) return true; // Fallback to intra-state if codes can't be found
  return code1 === code2;
};

/**
 * Formats an address block with the State and State Code.
 * @param {string} address - Base address
 * @param {string} state - State name
 * @returns {string} - Formatted address string
 */
export const formatAddressWithStateCode = (address, state) => {
  const code = getGSTCode(state);
  const stateInfo = state ? `${state}${code ? ` (${code})` : ''}` : '';
  
  if (!address) return stateInfo;
  return `${address}\n${stateInfo}`;
};
