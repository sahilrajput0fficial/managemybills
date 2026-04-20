import apiClient from '../../../api/apiClient';

/**
 * Fetches dashboard data including KPIs, top products, alerts, and trends.
 * @param {Object} params - The filtering parameters (startDate, endDate).
 * @returns {Promise<Object>} The dashboard data.
 */
export const fetchDashboardData = async (params = {}) => {
  try {
    const response = await apiClient.get('/dashboard', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    throw error;
  }
};
