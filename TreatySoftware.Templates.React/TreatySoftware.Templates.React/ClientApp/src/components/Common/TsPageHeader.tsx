import type { ReactElement } from 'react'
import { makeStyles, tokens, Text, Breadcrumb, BreadcrumbItem, BreadcrumbButton, BreadcrumbDivider } from '@fluentui/react-components'

const useStyles = makeStyles({
    header: {
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacingVerticalXS,
        paddingBottom: tokens.spacingVerticalL,
        borderBottomWidth: '1px',
        borderBottomStyle: 'solid',
        borderBottomColor: tokens.colorNeutralStroke2,
        marginBottom: tokens.spacingVerticalL,
    },
    topRow: {
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: tokens.spacingHorizontalM,
    },
    titleArea: {
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacingVerticalXXS,
    },
})

export interface TsPageHeaderBreadcrumb {
    label: string
    onClick?: () => void
}

export interface TsPageHeaderProps {
    title: string
    subtitle?: string
    breadcrumbs?: TsPageHeaderBreadcrumb[]
    actions?: ReactElement
}

export function TsPageHeader({ title, subtitle, breadcrumbs, actions }: TsPageHeaderProps) {
    const styles = useStyles()

    return (
        <div className={styles.header}>
            {breadcrumbs && breadcrumbs.length > 0 && (
                <Breadcrumb size="small">
                    {breadcrumbs.map((crumb, i) => (
                        <>
                            <BreadcrumbItem key={i}>
                                <BreadcrumbButton
                                    current={i === breadcrumbs.length - 1}
                                    onClick={crumb.onClick}
                                >
                                    {crumb.label}
                                </BreadcrumbButton>
                            </BreadcrumbItem>
                            {i < breadcrumbs.length - 1 && <BreadcrumbDivider key={`div-${i}`} />}
                        </>
                    ))}
                </Breadcrumb>
            )}
            <div className={styles.topRow}>
                <div className={styles.titleArea}>
                    <Text as="h1" size={700} weight="semibold">{title}</Text>
                    {subtitle && (
                        <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>{subtitle}</Text>
                    )}
                </div>
                {actions && <div>{actions}</div>}
            </div>
        </div>
    )
}
