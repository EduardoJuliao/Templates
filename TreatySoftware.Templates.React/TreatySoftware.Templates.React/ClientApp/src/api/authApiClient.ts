// ─── Auth types ────────────────────────────────────────────────────────────────

export interface LoginInput {
    username: string
    password: string
}

export interface RegisterInput {
    username: string
    email: string
    password: string
}

export interface CurrentUser {
    username: string
    isAuthenticated: boolean
    roles: string[]
}

// ─── Core fetch wrapper ────────────────────────────────────────────────────────

async function authFetch<T>(url: string, options?: RequestInit): Promise<T> {
    const response = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...options?.headers },
        credentials: 'same-origin',
        ...options,
    })

    if (!response.ok) {
        const message = await response.text().catch(() => response.statusText)
        throw { message, status: response.status }
    }

    if (response.status === 204) return undefined as T
    return response.json() as Promise<T>
}

// ─── Auth API ──────────────────────────────────────────────────────────────────

export const authApi = {
    login: (input: LoginInput) =>
        authFetch<{ username: string }>('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify(input),
        }),

    logout: () =>
        authFetch<void>('/api/auth/logout', { method: 'POST' }),

    getCurrentUser: () =>
        authFetch<CurrentUser>('/api/auth/me'),

    forgotPassword: (email: string) =>
        authFetch<{ message: string; debugToken?: string }>('/api/auth/forgot-password', {
            method: 'POST',
            body: JSON.stringify({ email }),
        }),

    resetPassword: (token: string, newPassword: string) =>
        authFetch<{ message: string }>('/api/auth/reset-password', {
            method: 'POST',
            body: JSON.stringify({ token, newPassword }),
        }),

    twoFactor: {
        setup: () =>
            authFetch<{ secret: string; otpUri: string; hint: string }>('/api/auth/2fa/setup'),

        enable: (code: string) =>
            authFetch<{ message: string }>('/api/auth/2fa/enable', {
                method: 'POST',
                body: JSON.stringify({ code }),
            }),

        disable: (code: string) =>
            authFetch<{ message: string }>('/api/auth/2fa/disable', {
                method: 'POST',
                body: JSON.stringify({ code }),
            }),

        verify: (code: string) =>
            authFetch<{ message: string }>('/api/auth/2fa/verify', {
                method: 'POST',
                body: JSON.stringify({ code }),
            }),
    },
}
