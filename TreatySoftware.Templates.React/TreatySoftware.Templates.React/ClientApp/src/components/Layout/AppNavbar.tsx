import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import i18n from 'i18next'
import {
    makeStyles,
    tokens,
    TabList,
    Tab,
    Avatar,
    Text,
    Button,
    Divider,
    Popover,
    PopoverTrigger,
    PopoverSurface,
    CounterBadge,
    Menu,
    MenuTrigger,
    MenuButton,
    MenuPopover,
    MenuList,
    MenuItemRadio,
} from '@fluentui/react-components'
import { ThemeToggleButton } from './TsThemeProvider'

export type Page = 'home' | 'components'

const LANGUAGES = [
    { code: 'en', flag: '🇬🇧', label: 'English' },
    { code: 'pt', flag: '🇵🇹', label: 'Português' },
    { code: 'es', flag: '🇪🇸', label: 'Español' },
    { code: 'ar', flag: '🇸🇦', label: 'العربية' },
]

// Sample notification data — replace with real API data in production
const SAMPLE_NOTIFICATIONS = [
    { icon: '✅', text: 'Deployment completed successfully', time: '2 min ago' },
    { icon: 'ℹ️', text: 'System update scheduled for tonight', time: '1 hr ago' },
    { icon: '⚠️', text: 'API key expiring in 3 days', time: 'Yesterday' },
]

const useStyles = makeStyles({
    navbar: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingInlineStart: tokens.spacingHorizontalXXL,
        paddingInlineEnd: tokens.spacingHorizontalXXL,
        height: '52px',
        backgroundColor: tokens.colorNeutralBackground1,
        borderBottomWidth: '1px',
        borderBottomStyle: 'solid',
        borderBottomColor: tokens.colorNeutralStroke2,
        boxShadow: tokens.shadow4,
        position: 'sticky',
        top: '0',
        zIndex: 100,
    },
    brand: {
        display: 'flex',
        alignItems: 'center',
        gap: tokens.spacingHorizontalS,
        minWidth: '180px',
    },
    brandDot: {
        width: '10px',
        height: '10px',
        borderRadius: '50%',
        backgroundColor: tokens.colorBrandBackground,
        display: 'inline-block',
        marginInlineEnd: tokens.spacingHorizontalXS,
    },
    user: {
        display: 'flex',
        alignItems: 'center',
        gap: tokens.spacingHorizontalS,
        minWidth: '180px',
        justifyContent: 'flex-end',
    },
    userName: {
        color: tokens.colorNeutralForeground2,
    },
    // Notification bell
    bellWrapper: {
        position: 'relative',
        display: 'inline-flex',
    },
    bellBadge: {
        position: 'absolute',
        top: '-2px',
        insetInlineEnd: '-2px',
        pointerEvents: 'none',
    },
    // Notification panel
    notifPanel: {
        display: 'flex',
        flexDirection: 'column',
        minWidth: '300px',
    },
    notifHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingInlineStart: tokens.spacingHorizontalM,
        paddingInlineEnd: tokens.spacingHorizontalM,
        paddingTop: tokens.spacingVerticalS,
        paddingBottom: tokens.spacingVerticalS,
        borderBottomWidth: '1px',
        borderBottomStyle: 'solid',
        borderBottomColor: tokens.colorNeutralStroke2,
    },
    notifItem: {
        display: 'flex',
        gap: tokens.spacingHorizontalS,
        paddingInlineStart: tokens.spacingHorizontalM,
        paddingInlineEnd: tokens.spacingHorizontalM,
        paddingTop: tokens.spacingVerticalS,
        paddingBottom: tokens.spacingVerticalS,
        alignItems: 'flex-start',
        ':hover': {
            backgroundColor: tokens.colorNeutralBackground2,
        },
    },
    notifBody: {
        flex: 1,
        minWidth: 0,
    },
    notifTime: {
        color: tokens.colorNeutralForeground3,
        flexShrink: 0,
        paddingTop: '2px',
    },
    notifFooter: {
        paddingTop: tokens.spacingVerticalXS,
        paddingBottom: tokens.spacingVerticalXS,
        borderTopWidth: '1px',
        borderTopStyle: 'solid',
        borderTopColor: tokens.colorNeutralStroke2,
        display: 'flex',
        justifyContent: 'center',
    },
    emptyState: {
        paddingInlineStart: tokens.spacingHorizontalM,
        paddingInlineEnd: tokens.spacingHorizontalM,
        paddingTop: tokens.spacingVerticalL,
        paddingBottom: tokens.spacingVerticalL,
        textAlign: 'center',
        color: tokens.colorNeutralForeground3,
    },
    langFlag: {
        fontSize: '16px',
        lineHeight: 1,
    },
})

interface AppNavbarProps {
    currentPage: Page
    onNavigate: (page: Page) => void
    currentUser?: { username: string } | null
    onLogout?: () => void
    onShowLogin?: () => void
}

export function AppNavbar({ currentPage, onNavigate, currentUser, onLogout, onShowLogin }: AppNavbarProps) {
    const styles = useStyles()
    const { t } = useTranslation()
    const currentLang = i18n.language
    const [notifCount, setNotifCount] = useState(SAMPLE_NOTIFICATIONS.length)

    const activeLang = LANGUAGES.find(l => l.code === currentLang) ?? LANGUAGES[0]

    // Conditional tab — declared outside JSX so template directives stay valid JS
    let componentsTab: ReactNode = null
    //#if (includeExamplePage)
    componentsTab = <Tab value="components">{t('nav.components')}</Tab>
    //#endif

    // Conditional user section — default: placeholder; overridden when auth is enabled
    let userSection: ReactNode = (
        <>
            <Text size={200} className={styles.userName}>
                {t('nav.user')}
            </Text>
            <Avatar name={t('nav.user')} color="colorful" size={32} />
        </>
    )
    //#if (includeAuth)
    if (currentUser) {
        userSection = (
            <>
                <Text size={200} className={styles.userName}>
                    {currentUser.username}
                </Text>
                <Avatar name={currentUser.username} color="colorful" size={32} />
                <Divider vertical style={{ height: '24px' }} />
                <Button appearance="subtle" size="small" onClick={onLogout}>
                    {t('nav.logout')}
                </Button>
            </>
        )
    } else {
        userSection = (
            <Button appearance="subtle" size="small" onClick={onShowLogin}>
                {t('nav.login')}
            </Button>
        )
    }
    //#endif

    return (
        <header className={styles.navbar}>
            {/* Brand */}
            <div className={styles.brand}>
                <span className={styles.brandDot} />
                <Text weight="semibold" size={400}>
                    {t('nav.brand')}
                </Text>
            </div>

            {/* Navigation tabs */}
            <TabList
                selectedValue={currentPage}
                onTabSelect={(_, data) => onNavigate(data.value as Page)}
            >
                <Tab value="home">{t('nav.home')}</Tab>
                {componentsTab}
            </TabList>

            {/* Right-side controls */}
            <div className={styles.user}>

                {/* Theme toggle */}
                <ThemeToggleButton />

                <Divider vertical style={{ height: '24px' }} />

                {/* Language switcher dropdown */}
                <Menu>
                    <MenuTrigger>
                        <MenuButton
                            appearance="subtle"
                            size="small"
                            icon={<span className={styles.langFlag}>{activeLang.flag}</span>}
                        >
                            {activeLang.label}
                        </MenuButton>
                    </MenuTrigger>
                    <MenuPopover>
                        <MenuList
                            checkedValues={{ lang: [currentLang] }}
                            onCheckedValueChange={(_, data) => {
                                if (data.checkedItems[0]) i18n.changeLanguage(data.checkedItems[0])
                            }}
                        >
                            {LANGUAGES.map(lang => (
                                <MenuItemRadio
                                    key={lang.code}
                                    name="lang"
                                    value={lang.code}
                                    icon={<span className={styles.langFlag}>{lang.flag}</span>}
                                >
                                    {lang.label}
                                </MenuItemRadio>
                            ))}
                        </MenuList>
                    </MenuPopover>
                </Menu>

                <Divider vertical style={{ height: '24px' }} />

                {/* Notification bell with Popover panel */}
                <Popover>
                    <PopoverTrigger disableButtonEnhancement>
                        <span className={styles.bellWrapper}>
                            <Button
                                appearance="subtle"
                                size="small"
                                aria-label={t('nav.notifications')}
                            >
                                🔔
                            </Button>
                            {notifCount > 0 && (
                                <CounterBadge
                                    count={notifCount}
                                    color="danger"
                                    size="small"
                                    className={styles.bellBadge}
                                />
                            )}
                        </span>
                    </PopoverTrigger>

                    <PopoverSurface style={{ padding: 0 }}>
                        <div className={styles.notifPanel}>
                            {/* Panel header */}
                            <div className={styles.notifHeader}>
                                <Text weight="semibold">{t('nav.notifications')}</Text>
                                {notifCount > 0 && (
                                    <CounterBadge count={notifCount} color="brand" size="small" />
                                )}
                            </div>

                            {/* Notification items */}
                            {notifCount > 0
                                ? SAMPLE_NOTIFICATIONS.map((n, i) => (
                                    <div key={i} className={styles.notifItem}>
                                        <Text>{n.icon}</Text>
                                        <Text size={300} className={styles.notifBody}>
                                            {n.text}
                                        </Text>
                                        <Text size={200} className={styles.notifTime}>
                                            {n.time}
                                        </Text>
                                    </div>
                                ))
                                : (
                                    <div className={styles.emptyState}>
                                        <Text size={300}>No new notifications</Text>
                                    </div>
                                )
                            }

                            {/* Footer action */}
                            <div className={styles.notifFooter}>
                                <Button
                                    appearance="transparent"
                                    size="small"
                                    onClick={() => setNotifCount(0)}
                                >
                                    {t('nav.markAllRead')}
                                </Button>
                            </div>
                        </div>
                    </PopoverSurface>
                </Popover>

                <Divider vertical style={{ height: '24px' }} />

                {/* User info */}
                {userSection}
            </div>
        </header>
    )
}
