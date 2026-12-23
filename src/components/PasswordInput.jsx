/**
 * Project: Student Management System
 * Component: PasswordInput
 * 
 * Reusable password input field with a toggleable eye icon to show/hide plaintext password.
 */

import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function PasswordInput({ value, onChange, name, placeholder, error }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className={`input-wrap ${error ? 'has-error' : ''}`}>
      <Lock size={18} className="ic" />
      <input
        type={showPassword ? 'text' : 'password'}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete="off"
      />
      <button
        type="button"
        className="eye"
        onClick={() => setShowPassword((prev) => !prev)}
        aria-label="Toggle password visibility"
      >
        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}
