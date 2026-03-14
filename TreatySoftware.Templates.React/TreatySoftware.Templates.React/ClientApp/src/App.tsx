import { useState, useEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { makeStyles, tokens } from '@fluentui/react-components'
import { TsThemeProvider } from './components/Layout/TsThemeProvider'
import { AppNavbar, type Page } from './components/Layout/AppNavbar'
import { HomePage } from './components/Home/HomePage'
//#if (includeExamplePage)
import { ComponentsPage } from './components/Components/ComponentsPage'
//#endif
//#if (includeAuth)
import { authApi } from './api/authApiClient'
import { LoginPage } from './components/Auth/LoginPage'
//#endif

const RTL_LANGUAGES = new Set(['ar'])

const useStyles = makeStyles({
    layout: {
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: tokens.colorNeutralBackground3,
    },
    content: {
        flex: '1',
        overflow: 'auto',
    },
})

export default function App() {
    const styles = useStyles()
    const [currentPage, setCurrentPage] = useState<Page>('home')
    const { i18n } = useTranslation()
    const dir = RTL_LANGUAGES.has(i18n.language) ? 'rtl' : 'ltr'

    //#if (includeAuth)
    const [currentUser, setCurrentUser] = useState<{ username: string } | null>(null)
    const [showLogin, setShowLogin] = useState(false)

    useEffect(() => {
        authApi.getCurrentUser()
            .then(user => setCurrentUser(user))
            .catch(() => {})
    }, [])

    const handleLoginSuccess = (user: { username: string }) => {
        setCurrentUser(user)
        setShowLogin(false)
    }

    const handleLogout = async () => {
        try { await authApi.logout() } catch { /* ignore */ }
        setCurrentUser(null)
    }
    //#endif

    // Navigate and clear any open login page
    let handleNavigate: (page: Page) => void = (page) => setCurrentPage(page)
    //#if (includeAuth)
    handleNavigate = (page: Page) => {
        setShowLogin(false)
        setCurrentPage(page)
    }
    //#endif

    // Conditional page — declared outside JSX so template directives stay valid JS
    let extraPage: ReactNode = null
    //#if (includeExamplePage)
    if (currentPage === 'components') extraPage = <ComponentsPage />
    //#endif

    // Main content — swapped for the login page when showLogin is true
    let mainContent: ReactNode = (
        <>
            {currentPage === 'home' && <HomePage onNavigate={handleNavigate} />}
            {extraPage}
        </>
    )
    //#if (includeAuth)
    if (showLogin) mainContent = <LoginPage onLogin={handleLoginSuccess} />
    //#endif

    return (
        <TsThemeProvider dir={dir}>
            <div className={styles.layout}>
                <AppNavbar
                    currentPage={currentPage}
                    onNavigate={handleNavigate}
                    //#if (includeAuth)
                    currentUser={currentUser}
                    onLogout={handleLogout}
                    onShowLogin={() => setShowLogin(true)}
                    //#endif
                />
                <main className={styles.content}>
                    {mainContent}
                </main>
            </div>
        </TsThemeProvider>
    )
}
