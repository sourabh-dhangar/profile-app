import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('myprofile_token'));
  const [loading, setLoading] = useState(true);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [walletData, setWalletData] = useState(null);
  const [walletLoading, setWalletLoading] = useState(false);

  const refreshWallet = async () => {
    const activeToken = localStorage.getItem('myprofile_token');
    if (!activeToken) return;
    setWalletLoading(true);
    try {
      const res = await api.get('/coins/wallet');
      if (res.data?.success && res.data?.data) {
        setWalletData(res.data.data);
        setUser((prev) =>
          prev
            ? {
                ...prev,
                coins: res.data.data.coins,
                totalCoinsEarned: res.data.data.totalCoinsEarned,
                totalCoinsSpent: res.data.data.totalCoinsSpent,
                referralCode: res.data.data.referralCode,
                referralLink: res.data.data.referralLink,
                referralCount: res.data.data.referralCount,
              }
            : prev
        );
      }
    } catch (err) {
      // Ignore wallet refresh failure silently
    } finally {
      setWalletLoading(false);
    }
  };

  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        if (res.data.success) {
          setUser(res.data.data.user);
          setProfile(res.data.data.profile);
          refreshWallet();
        }
      } catch (err) {
        console.error('Failed to restore session:', err);
        logout();
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [token]);

  const login = (newToken, userData, profileData) => {
    localStorage.setItem('myprofile_token', newToken);
    setToken(newToken);
    setUser(userData);
    setProfile(profileData);
  };

  const logout = () => {
    localStorage.removeItem('myprofile_token');
    setToken(null);
    setUser(null);
    setProfile(null);
    setWalletData(null);
    setWalletModalOpen(false);
  };

  const updateProfileState = (updatedProfile) => {
    setProfile(updatedProfile);
  };

  const updateUserCoins = (nextCoins, nextSpent, nextEarned) => {
    setUser((prev) =>
      prev
        ? {
            ...prev,
            coins: nextCoins,
            ...(typeof nextSpent === 'number' ? { totalCoinsSpent: nextSpent } : {}),
            ...(typeof nextEarned === 'number' ? { totalCoinsEarned: nextEarned } : {}),
          }
        : prev
    );
    setWalletData((prev) =>
      prev
        ? {
            ...prev,
            coins: nextCoins,
            ...(typeof nextSpent === 'number' ? { totalCoinsSpent: nextSpent } : {}),
            ...(typeof nextEarned === 'number' ? { totalCoinsEarned: nextEarned } : {}),
          }
        : prev
    );
  };

  const openWallet = () => setWalletModalOpen(true);
  const closeWallet = () => setWalletModalOpen(false);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        token,
        loading,
        login,
        logout,
        updateProfileState,
        walletModalOpen,
        openWallet,
        closeWallet,
        walletData,
        walletLoading,
        refreshWallet,
        updateUserCoins,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
