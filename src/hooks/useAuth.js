import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

/**
 * Custom hook to consume the AuthContext safely.
 * @returns {Object} Authentication state and methods (user, login, logout, isAdmin, etc.)
 * @throws {Error} If used outside of an AuthProvider scope
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  // Custom Hook အား အကာအကွယ်မရှိဘဲ လွဲမှားစွာ ယူသုံးမိခြင်းမှ ကာကွယ်ရန် တင်းကျပ်စွာ စစ်ဆေးခြင်း
  if (!context) {
    throw new Error('useAuth must be used strictly within an AuthProvider scope');
  }
  
  return context;
};