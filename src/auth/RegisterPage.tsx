import { useState, type FormEvent } from 'react';
import { useAuth } from './AuthContext';

interface RegisterPageProps {
    onSwitch: () => void;
}

export function RegisterPage({ onSwitch }: RegisterPageProps) {
    const { register } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('两次输入的密码不一致');
            return;
        }

        setSubmitting(true);

        try {
            await register(username.trim(), password);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : '注册失败，请稍后重试',
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <h1>注册 1D100</h1>
            <p>创建账号，保存你的角色和设定</p>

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
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                />
                <small>至少 8 位</small>
            </label>

            <label>
                确认密码
                <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) =>
                        setConfirmPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
                    required
                />
            </label>

            <button type="submit" disabled={submitting}>
                {submitting ? '注册中...' : '注册'}
            </button>

            <button type="button" onClick={onSwitch}>
                已有账号？去登录
            </button>
        </form>
    );
}