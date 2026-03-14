import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
    FluentProvider,
    webLightTheme,
    makeStyles,
    tokens,
    Text,
    Button,
    Field,
    Input,
    Card,
} from '@fluentui/react-components'
import { EyeRegular, EyeOffRegular } from '@fluentui/react-icons'
import { authApi } from '../../api/authApiClient'
import { LanguageSelector } from '../Common/LanguageSelector'

const useStyles = makeStyles({
    backdrop: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: '#1a1a2e',
        padding: `${tokens.spacingVerticalXXXL} ${tokens.spacingHorizontalXXL}`,
    },
    card: {
        width: '100%',
        maxWidth: '380px',
        padding: `${tokens.spacingVerticalXXL} ${tokens.spacingHorizontalXXL}`,
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacingVerticalL,
        position: 'relative',
    },
    languageSelector: {
        position: 'absolute',
        top: tokens.spacingVerticalM,
        right: tokens.spacingHorizontalM,
    },
    header: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: tokens.spacingVerticalS,
        textAlign: 'center',
    },
    brand: {
        display: 'flex',
        alignItems: 'center',
        gap: tokens.spacingHorizontalXS,
    },
    brandDot: {
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        backgroundColor: tokens.colorBrandBackground,
        display: 'inline-block',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacingVerticalM,
    },
    error: {
        color: tokens.colorPaletteRedForeground1,
        textAlign: 'center',
    },
    success: {
        color: tokens.colorPaletteGreenForeground1,
        textAlign: 'center',
    },
    submitButton: {
        width: '100%',
    },
    forgotLink: {
        paddingInlineStart: 0,
        color: tokens.colorBrandForeground1,
        textAlign: 'start',
        minWidth: 'auto',
    },
    backLink: {
        textAlign: 'center',
        color: tokens.colorNeutralForeground3,
    },
    debugTokenNote: {
        color: tokens.colorNeutralForeground3,
        fontStyle: 'italic',
        textAlign: 'center',
    },
})

type View = 'login' | 'forgot'

interface LoginPageProps {
    onLogin: (user: { username: string }) => void
}

export function LoginPage({ onLogin }: LoginPageProps) {
    const { t } = useTranslation()
    const styles = useStyles()

    // ── Login state ───────────────────────────────────────────────────────────
    const [view, setView] = useState<View>('login')
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)

    // ── Forgot-password state ─────────────────────────────────────────────────
    const [email, setEmail] = useState('')
    // null  = email step  |  string = reset token received, show reset form
    const [resetToken, setResetToken] = useState<string | null>(null)
    const [newPassword, setNewPassword] = useState('')
    const [showNewPassword, setShowNewPassword] = useState(false)
    const [resetSuccess, setResetSuccess] = useState(false)

    // ── Shared state ──────────────────────────────────────────────────────────
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    // ── Handlers ──────────────────────────────────────────────────────────────
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            const user = await authApi.login({ username, password })
            onLogin(user)
        } catch {
            setError(t('login.error'))
        } finally {
            setLoading(false)
        }
    }

    const handleForgotPassword = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            const res = await authApi.forgotPassword(email)
            setResetToken(res.debugToken ?? '')
        } catch {
            setError(t('login.forgotError'))
        } finally {
            setLoading(false)
        }
    }

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            await authApi.resetPassword(resetToken!, newPassword)
            setResetSuccess(true)
        } catch {
            setError(t('login.resetError'))
        } finally {
            setLoading(false)
        }
    }

    const goToLogin = () => {
        setView('login')
        setError('')
        setResetToken(null)
        setResetSuccess(false)
        setEmail('')
        setNewPassword('')
    }

    const goToForgot = () => {
        setView('forgot')
        setError('')
    }

    // ── Derived labels ────────────────────────────────────────────────────────
    const title = view === 'login'
        ? t('login.title')
        : resetSuccess ? t('login.resetSuccessTitle') : t('login.forgotTitle')

    const subtitle = view === 'login'
        ? t('login.subtitle')
        : resetToken !== null && !resetSuccess
            ? t('login.resetSubtitle')
            : !resetSuccess ? t('login.forgotSubtitle') : undefined

    return (
        <div className={styles.backdrop}>
            <FluentProvider theme={webLightTheme}>
                <Card className={styles.card}>
                    {/* Language Selector */}
                    <div className={styles.languageSelector}>
                        <LanguageSelector />
                    </div>

                    {/* Header */}
                    <div className={styles.header}>
                        <div className={styles.brand}>
                            <span className={styles.brandDot} />
                            <Text size={400} weight="semibold">TreatySoftware</Text>
                        </div>
                        <Text as="h1" size={700} weight="bold">{title}</Text>
                        {subtitle && (
                            <Text size={300} style={{ color: tokens.colorNeutralForeground3 }}>
                                {subtitle}
                            </Text>
                        )}
                    </div>

                    {/* ── Login form ─────────────────────────────────────────── */}
                    {view === 'login' && (
                        <form onSubmit={handleLogin} className={styles.form}>
                            <Field label={t('login.username')} required>
                                <Input
                                    value={username}
                                    onChange={(_, d) => setUsername(d.value)}
                                    autoComplete="username"
                                    disabled={loading}
                                />
                            </Field>

                            <Field label={t('login.password')} required>
                                <Input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(_, d) => setPassword(d.value)}
                                    autoComplete="current-password"
                                    disabled={loading}
                                    contentAfter={
                                        <Button
                                            appearance="transparent"
                                            size="small"
                                            icon={showPassword ? <EyeOffRegular /> : <EyeRegular />}
                                            onClick={() => setShowPassword(v => !v)}
                                            aria-label={t(showPassword ? 'login.hidePassword' : 'login.showPassword')}
                                            type="button"
                                        />
                                    }
                                />
                            </Field>

                            <Button
                                appearance="transparent"
                                size="small"
                                className={styles.forgotLink}
                                onClick={goToForgot}
                                type="button"
                            >
                                {t('login.forgotPassword')}
                            </Button>

                            {error && <Text size={200} className={styles.error}>{error}</Text>}

                            <Button
                                type="submit"
                                appearance="primary"
                                disabled={loading || !username || !password}
                                className={styles.submitButton}
                            >
                                {t('login.submit')}
                            </Button>
                        </form>
                    )}

                    {/* ── Forgot password — step 1: enter email ─────────────── */}
                    {view === 'forgot' && resetToken === null && (
                        <form onSubmit={handleForgotPassword} className={styles.form}>
                            <Field label={t('login.email')} required>
                                <Input
                                    type="email"
                                    value={email}
                                    onChange={(_, d) => setEmail(d.value)}
                                    autoComplete="email"
                                    disabled={loading}
                                />
                            </Field>

                            {error && <Text size={200} className={styles.error}>{error}</Text>}

                            <Button
                                type="submit"
                                appearance="primary"
                                disabled={loading || !email}
                                className={styles.submitButton}
                            >
                                {t('login.sendResetLink')}
                            </Button>

                            <Button
                                appearance="transparent"
                                size="small"
                                className={styles.backLink}
                                onClick={goToLogin}
                                type="button"
                            >
                                {t('login.backToSignIn')}
                            </Button>
                        </form>
                    )}

                    {/* ── Forgot password — step 2: set new password ────────── */}
                    {view === 'forgot' && resetToken !== null && !resetSuccess && (
                        <form onSubmit={handleResetPassword} className={styles.form}>
                            <Field label={t('login.debugTokenLabel')}>
                                <Input value={resetToken} readOnly />
                            </Field>
                            <Text size={100} className={styles.debugTokenNote}>
                                {t('login.debugTokenNote')}
                            </Text>

                            <Field label={t('login.newPassword')} required>
                                <Input
                                    type={showNewPassword ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={(_, d) => setNewPassword(d.value)}
                                    autoComplete="new-password"
                                    disabled={loading}
                                    contentAfter={
                                        <Button
                                            appearance="transparent"
                                            size="small"
                                            icon={showNewPassword ? <EyeOffRegular /> : <EyeRegular />}
                                            onClick={() => setShowNewPassword(v => !v)}
                                            aria-label={t(showNewPassword ? 'login.hidePassword' : 'login.showPassword')}
                                            type="button"
                                        />
                                    }
                                />
                            </Field>

                            {error && <Text size={200} className={styles.error}>{error}</Text>}

                            <Button
                                type="submit"
                                appearance="primary"
                                disabled={loading || !newPassword}
                                className={styles.submitButton}
                            >
                                {t('login.resetPassword')}
                            </Button>

                            <Button
                                appearance="transparent"
                                size="small"
                                className={styles.backLink}
                                onClick={goToLogin}
                                type="button"
                            >
                                {t('login.backToSignIn')}
                            </Button>
                        </form>
                    )}

                    {/* ── Reset success ─────────────────────────────────────── */}
                    {resetSuccess && (
                        <div className={styles.form}>
                            <Text size={300} className={styles.success}>
                                {t('login.resetSuccess')}
                            </Text>
                            <Button
                                appearance="primary"
                                onClick={goToLogin}
                                className={styles.submitButton}
                            >
                                {t('login.backToSignIn')}
                            </Button>
                        </div>
                    )}

                </Card>
            </FluentProvider>
        </div>
    )
}
