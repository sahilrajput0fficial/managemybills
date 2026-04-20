import * as dashboardService from "./dashboard.services.js";

export const getDashboardData = async (req, res) => {
    try {
        const companyId = req.currentCompanyId;
        const { startDate, endDate } = req.query;
        
        if (!companyId) {
            return res.status(400).json({ error: "Company ID is required" });
        }

        const [kpis, topProducts, alerts, trends, aging, cashFlow] = await Promise.all([
            dashboardService.getDashboardKPIs(companyId, startDate, endDate),
            dashboardService.getTopProducts(companyId, startDate, endDate),
            dashboardService.getOperationalAlerts(companyId),
            dashboardService.getTrends(companyId, startDate, endDate),
            dashboardService.getAgingAnalysis(companyId),
            dashboardService.getCashFlowTrends(companyId, startDate, endDate)
        ]);

        res.status(200).json({
            kpis,
            topProducts,
            alerts,
            trends,
            aging,
            cashFlow
        });
    } catch (error) {
        console.error("Dashboard controller error:", error);
        res.status(500).json({ error: error.message || "Internal Server Error" });
    }
};
