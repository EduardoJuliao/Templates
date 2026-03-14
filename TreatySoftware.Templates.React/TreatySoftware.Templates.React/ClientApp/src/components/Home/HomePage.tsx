import { useTranslation } from 'react-i18next'
import {
    makeStyles,
    tokens,
    Text,
    Button,
    Card,
    CardHeader,
    Badge,
} from '@fluentui/react-components'
import type { Page } from '../Layout/AppNavbar'

const useStyles = makeStyles({
    root: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: `${tokens.spacingVerticalXXXL} ${tokens.spacingHorizontalXXL}`,
        gap: tokens.spacingVerticalXXL,
    },
    hero: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: tokens.spacingVerticalL,
        textAlign: 'center',
        maxWidth: '640px',
    },
    badges: {
        display: 'flex',
        gap: tokens.spacingHorizontalS,
        flexWrap: 'wrap',
        justifyContent: 'center',
    },
    description: {
        color: tokens.colorNeutralForeground2,
    },
    actions: {
        display: 'flex',
        gap: tokens.spacingHorizontalM,
        flexWrap: 'wrap',
        justifyContent: 'center',
    },
    cards: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: tokens.spacingHorizontalL,
        width: '100%',
        maxWidth: '900px',
    },
    cardBody: {
        color: tokens.colorNeutralForeground2,
        paddingLeft: tokens.spacingHorizontalM,
        paddingRight: tokens.spacingHorizontalM,
        paddingBottom: tokens.spacingVerticalM,
    },
})

interface HomePageProps {
    onNavigate: (page: Page) => void
}

export function HomePage({ onNavigate }: HomePageProps) {
    const styles = useStyles()
    const { t } = useTranslation()

    return (
        <div className={styles.root}>
            <div className={styles.hero}>
                <div className={styles.badges}>
                    <Badge appearance="tint" color="brand">{t('home.badge.react')}</Badge>
                    <Badge appearance="tint" color="success">{t('home.badge.vite')}</Badge>
                    <Badge appearance="tint" color="informative">{t('home.badge.typescript')}</Badge>
                    <Badge appearance="tint" color="warning">{t('home.badge.fluentui')}</Badge>
                    <Badge appearance="tint" color="subtle">{t('home.badge.aspnet')}</Badge>
                </div>

                <Text as="h1" size={900} weight="bold">
                    {t('home.title')}
                </Text>

                <Text size={400} className={styles.description}>
                    {t('home.subtitle')}
                </Text>

                <div className={styles.actions}>
                    <Button
                        appearance="primary"
                        size="large"
                        onClick={() => onNavigate('components')}
                    >
                        {t('home.exploreComponents')}
                    </Button>
                    <Button
                        as="a"
                        appearance="outline"
                        size="large"
                        href="https://dev.azure.com/TreatySoftware/_git/TreatySoftware.Templates"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {t('home.viewDocs')}
                    </Button>
                </div>
            </div>

            <div className={styles.cards}>
                <Card>
                    <CardHeader
                        header={<Text weight="semibold">{t('home.features.react.title')}</Text>}
                        description={t('home.features.react.subtitle')}
                    />
                    <Text size={300} className={styles.cardBody}>
                        {t('home.features.react.body')}
                    </Text>
                </Card>

                <Card>
                    <CardHeader
                        header={<Text weight="semibold">{t('home.features.fluentui.title')}</Text>}
                        description={t('home.features.fluentui.subtitle')}
                    />
                    <Text size={300} className={styles.cardBody}>
                        {t('home.features.fluentui.body')}
                    </Text>
                </Card>

                <Card>
                    <CardHeader
                        header={<Text weight="semibold">{t('home.features.bff.title')}</Text>}
                        description={t('home.features.bff.subtitle')}
                    />
                    <Text size={300} className={styles.cardBody}>
                        {t('home.features.bff.body')}
                    </Text>
                </Card>
            </div>
        </div>
    )
}
