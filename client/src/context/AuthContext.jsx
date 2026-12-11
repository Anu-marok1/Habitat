import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('habitat_user') || localStorage.getItem('rentroom_user');
    return saved ? JSON.parse(saved) : {
      id: 'owner_simran',
      name: 'Simran Kaur',
      email: 'simran@simranpg.com',
      role: 'owner', // Default to Simran PG Owner
      pgId: 'simran_pg',
      pgName: 'Simran PG'
    };
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      localStorage.setItem('habitat_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('habitat_user');
      localStorage.removeItem('rentroom_user');
    }
  }, [user]);

  const loginAsOwner = (customData) => {
    const ownerUser = customData || {
      id: 'owner_simran',
      name: 'Simran Kaur',
      email: 'simran@simranpg.com',
      role: 'owner',
      pgId: 'simran_pg',
      pgName: 'Simran PG'
    };
    setUser(ownerUser);
    return ownerUser;
  };

  const loginAsTenant = (tenant) => {
    const tenantUser = {
      id: tenant._id || tenant.id,
      name: tenant.name,
      email: tenant.email,
      phone: tenant.phone,
      roomNumber: tenant.roomNumber || '',
      bed: tenant.bed || '',
      role: 'tenant',
      pgId: tenant.pgId || 'simran_pg',
      assigned: tenant.assigned !== undefined ? tenant.assigned : true
    };
    setUser(tenantUser);
    return tenantUser;
  };

  const loginAsAdmin = (customData) => {
    const adminUser = customData || {
      id: 'user_admin',
      name: 'Super Admin',
      email: 'admin@habitat.com',
      role: 'admin',
      pgId: 'all',
      pgName: 'Platform Central'
    };
    setUser(adminUser);
    return adminUser;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loginAsOwner,
        loginAsTenant,
        loginAsAdmin,
        logout,
        isAuthenticated: !!user,
        isOwner: user?.role === 'owner',
        isTenant: user?.role === 'tenant',
        isAdmin: user?.role === 'admin',
        loading,
        error
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
