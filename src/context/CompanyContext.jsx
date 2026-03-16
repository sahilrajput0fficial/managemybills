import React, { createContext, useContext, useState, useEffect } from 'react';

const CompanyContext = createContext();

export const useCompany = () => {
    const context = useContext(CompanyContext);
    if (!context) {
        throw new Error('useCompany must be used within a CompanyProvider');
    }
    return context;
};

export const CompanyProvider = ({ children }) => {
    const [companies, setCompanies] = useState(() => {
        const saved = localStorage.getItem('companies');
        return saved ? JSON.parse(saved) : [
            {
                id: 'default',
                name: 'Demo Company',
                gst: '27AABCU1234F1Z1',
                address: '123 Business Hub, Mumbai, Maharashtra',
                logo: null,
                type: 'Retail'
            }
        ];
    });

    const [activeCompanyId, setActiveCompanyId] = useState(() => {
        return localStorage.getItem('activeCompanyId') || 'default';
    });

    useEffect(() => {
        localStorage.setItem('companies', JSON.stringify(companies));
    }, [companies]);

    useEffect(() => {
        localStorage.setItem('activeCompanyId', activeCompanyId);
    }, [activeCompanyId]);

    const activeCompany = companies.find(c => c.id === activeCompanyId) || companies[0];

    const addCompany = (company) => {
        const newCompany = {
            ...company,
            id: Date.now().toString(),
        };
        setCompanies(prev => [...prev, newCompany]);
        setActiveCompanyId(newCompany.id);
    };

    const updateCompany = (id, updates) => {
        setCompanies(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    };

    const switchCompany = (id) => {
        setActiveCompanyId(id);
    };

    return (
        <CompanyContext.Provider value={{
            companies,
            activeCompany,
            addCompany,
            updateCompany,
            switchCompany
        }}>
            {children}
        </CompanyContext.Provider>
    );
};
