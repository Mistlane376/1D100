import { useState } from 'react';
import Dice from './components/Dice';
import type { User } from './api/client';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { LoginPage } from './auth/LoginPage';
import { RegisterPage } from './auth/RegisterPage';

function MainApp({ user, onLogout }: { user: User; onLogout: () => void }) {
    return (
        <div>
            <header>
                <h1>1D100--多功能网页跑团小工具</h1>
                <p>车卡、地图、对话、骰子，一起搞定</p>
                <p>
                    当前用户：{user.username}
                    <button type="button" onClick={onLogout}>
                        退出登录
                    </button>
                </p>
            </header>

            <Dice />
        </div>
    );
}

function AuthGate() {
    const { user, initializing, logout } = useAuth();
    const [mode, setMode] = useState<'login' | 'register'>('login');

    function handleLogout() {
        logout();
        setMode('login');
    }

    if (initializing) {
        return <p>正在恢复登录状态...</p>;
    }

    if (user) {
        return <MainApp user={user} onLogout={handleLogout} />;
    }

    if (mode === 'register') {
        return <RegisterPage onSwitch={() => setMode('login')} />;
    }

    return <LoginPage onSwitch={() => setMode('register')} />;
}

export default function App() {
    return (
        <AuthProvider>
            <AuthGate />
        </AuthProvider>
    );
}