import { useState, type FormEvent } from 'react';
import { useAuth } from './AuthContext';

interface LoginPageProps {
    onSwitch: () => void;
}

export function LoginPage({ onSwitch }: LoginPageProps) {
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            await login(username.trim(), password);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : '登录失败，请稍后重试',
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h1>登录 1D100</h1>
            <p>登录后继续你的跑团旅程</p>

            {error && <p role="alert">{error}</p>}

            <label>
                用户名
                <input
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    autoComplete="username"
                    maxLength={32}
                    required
                    autoFocus
                />
            </label>

            <label>
                密码
                <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                />
            </label>

            <button type="submit" disabled={submitting}>
                {submitting ? '登录中...' : '登录'}
            </button>

            <button type="button" onClick={onSwitch}>
                还没有账号？去注册
            </button>
        </form>
    );
}