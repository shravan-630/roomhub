import React, { createContext, useContext, useState, useEffect } from 'react';
import pb from '@/lib/pocketbaseClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const storedUserType = localStorage.getItem('userType');
    
    if (pb.authStore.isValid && storedUserType) {
      setCurrentUser(pb.authStore.model);
      setUserType(storedUserType);
      setIsAuthenticated(true);
    }
    
    setInitialLoading(false);
  }, []);

  const loginOwner = async (email, password) => {
    try {
      const authData = await pb.collection('owners').authWithPassword(email, password);
      setCurrentUser(authData.record);
      setUserType('owner');
      setIsAuthenticated(true);
      localStorage.setItem('userType', 'owner');
      return authData;
    } catch (error) {
      throw new Error(error.message || 'Login failed');
    }
  };

  const loginUser = async (email, password) => {
    try {
      const authData = await pb.collection('users').authWithPassword(email, password);
      setCurrentUser(authData.record);
      setUserType('user');
      setIsAuthenticated(true);
      localStorage.setItem('userType', 'user');
      return authData;
    } catch (error) {
      throw new Error(error.message || 'Login failed');
    }
  };

  const signupOwner = async (name, email, phone, password, passwordConfirm) => {
    try {
      await pb.collection('owners').create({
        name,
        email,
        phone,
        password,
        passwordConfirm
      }, { $autoCancel: false });
      
      const authData = await pb.collection('owners').authWithPassword(email, password);
      setCurrentUser(authData.record);
      setUserType('owner');
      setIsAuthenticated(true);
      localStorage.setItem('userType', 'owner');
      return authData;
    } catch (error) {
      throw new Error(error.message || 'Signup failed');
    }
  };

  const signupUser = async (name, email, password, passwordConfirm) => {
    try {
      await pb.collection('users').create({
        name,
        email,
        password,
        passwordConfirm
      }, { $autoCancel: false });
      
      const authData = await pb.collection('users').authWithPassword(email, password);
      setCurrentUser(authData.record);
      setUserType('user');
      setIsAuthenticated(true);
      localStorage.setItem('userType', 'user');
      return authData;
    } catch (error) {
      throw new Error(error.message || 'Signup failed');
    }
  };

  const logout = () => {
    pb.authStore.clear();
    setCurrentUser(null);
    setUserType(null);
    setIsAuthenticated(false);
    localStorage.removeItem('userType');
  };

  const value = {
    currentUser,
    userType,
    isAuthenticated,
    initialLoading,
    loginOwner,
    loginUser,
    signupOwner,
    signupUser,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};