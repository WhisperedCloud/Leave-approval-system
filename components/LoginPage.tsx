import React, { useState } from 'react';
import { USERS } from '../constants';
import { ShieldAlertIcon } from './icons';

interface LoginPageProps {
    onLogin: (userId: number) => void;
    isLoading: boolean;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, isLoading }) => {
    const [selectedUserId, setSelectedUserId] = useState<number>(USERS[3].id); // Default to Emi Lee

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onLogin(selectedUserId);
    };

    return (
        <div className="flex h-screen w-full items-center justify-center bg-slate-100">
            <div className="w-full max-w-sm">
                <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-lg">
                    <div className="flex flex-col items-center mb-6">
                        <div className="bg-red-100 p-3 rounded-full mb-3">
                           <ShieldAlertIcon className="h-8 w-8 text-red-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-800">LeaveApp Login</h1>
                        <p className="text-slate-500 text-sm mt-1">Select a user to continue</p>
                    </div>

                    <div className="mb-6">
                        <label htmlFor="user-select" className="block text-sm font-medium text-slate-700 mb-1">
                            User Profile
                        </label>
                        <select
                            id="user-select"
                            value={selectedUserId}
                            onChange={(e) => setSelectedUserId(Number(e.target.value))}
                            className="w-full px-3 py-2 border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500"
                        >
                            {USERS.map(user => (
                                <option key={user.id} value={user.id}>
                                    {user.name} ({user.role})
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-wait"
                    >
                        {isLoading ? 'Logging In...' : 'Login'}
                    </button>
                </form>
                 <p className="text-xs text-slate-400 text-center mt-6">
                    This is a simulated login. No password is required.
                </p>
            </div>
        </div>
    );
};

export default LoginPage;
