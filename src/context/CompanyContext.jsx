import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { companyService } from '../api/companyService';

const CompanyContext = createContext();



const DEMO_COMPANY = {
    id: "default",
    name: "Demo Company",
    gstin: "27AABCU1234F1Z1",
    address: "New Business Address, Default City",
    logoUrl: null,
    type: "Retail",
    currency: "INR",
    financialYearStart: "2026-04-01",
};
export const useCompany = () => {
    const context = useContext(CompanyContext);
    if (!context) {
        throw new Error('useCompany must be used within a CompanyProvider');
    }
    return context;
};

export const CompanyProvider = ({ children }) => {
    const { user } = useAuth();
    const [companies, setCompanies] = useState([DEMO_COMPANY]);

    const [activeCompanyId, setActiveCompanyId] = useState(() => {
        return localStorage.getItem('activeCompanyId') || DEMO_COMPANY.id;
    });
    const [loadingCompanies, setLoadingCompanies] = useState(true);

    const fetchCompanies = useCallback(async () => {
        if (!user) {
            setCompanies([]);
            setLoadingCompanies(false);
            return;
        }

        try {
            setLoadingCompanies(true);
            const response = await companyService.getCompanies();
            const fetchedCompanies = response?.data || response || [];
            if (Array.isArray(fetchedCompanies)) {
                setCompanies(fetchedCompanies);

                const activeId = localStorage.getItem('activeCompanyId') || DEMO_COMPANY.id;
                const activeExists = fetchedCompanies.find(c => (c._id === activeId || c.id === activeId));

                if (!activeExists && fetchedCompanies.length > 0) {
                    const firstCompanyId = fetchedCompanies[0]._id || fetchedCompanies[0].id;
                    setActiveCompanyId(firstCompanyId);
                } else if (activeExists) {
                    setActiveCompanyId(activeExists._id || activeExists.id);
                }
            } else {
                setCompanies([]);
            }
        } catch (error) {
            console.error('Failed to fetch companies:', error);
            setCompanies([]);
        } finally {
            setLoadingCompanies(false);
        }
    }, [user]);

    useEffect(() => {
        fetchCompanies();
    }, [fetchCompanies]);

    useEffect(() => {
        if (activeCompanyId) {
            localStorage.setItem('activeCompanyId', activeCompanyId);
        } else {
            localStorage.removeItem('activeCompanyId');
        }
    }, [activeCompanyId]);
    const activeCompany = companies.find(c => c._id === activeCompanyId || c.id === activeCompanyId) || companies[0] || DEMO_COMPANY || null;
    const addCompany = (newCompany) => {
        setCompanies(prev => [...prev, newCompany]);
        setActiveCompanyId(newCompany._id || newCompany.id);
    };

    const updateCompany = async (id, updates) => {
        try {
            const result = await companyService.updateCompany(id, updates);
            const updatedCompanyObj = result?.data || result;
            setCompanies(prev => prev.map(c => (c._id === id || c.id === id) ? { ...c, ...updatedCompanyObj } : c));
        } catch (error) {
            console.error('Failed to update company:', error);
            throw error; // Re-throw to inform frontend handler
        }
    };

    const switchCompany = (id) => {
        setActiveCompanyId(id);
    };


    return (
        <CompanyContext.Provider value={{
            companies,
            activeCompany,
            loadingCompanies,
            addCompany,
            updateCompany,
            switchCompany,
            refreshCompanies: fetchCompanies,

            setCompanies
        }}>
            {children}
        </CompanyContext.Provider>
    );
};
