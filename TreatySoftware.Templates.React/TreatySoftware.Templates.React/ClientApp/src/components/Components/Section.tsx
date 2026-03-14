import { useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { makeStyles, tokens, Text, Divider, TabList, Tab } from '@fluentui/react-components'

export const useSectionStyles = makeStyles({
    section: {
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacingVerticalL,
    },
    title: {
        color: tokens.colorNeutralForeground1,
    },
})

interface SectionProps {
    title: string
    code?: string
    children: ReactNode
    sectionRef?: React.RefObject<HTMLDivElement>
}

export function Section({ title, code, children, sectionRef }: SectionProps) {
    const styles = useSectionStyles()
    const [tab, setTab] = useState<'preview' | 'code'>('preview')
    const { t } = useTranslation()

    return (
        <div ref={sectionRef} className={styles.section}>
            <Text as="h2" size={600} weight="semibold" className={styles.title}>
                {title}
            </Text>

            {code && (
                <TabList
                    size="small"
                    selectedValue={tab}
                    onTabSelect={(_, d) => setTab(d.value as 'preview' | 'code')}
                >
                    <Tab value="preview">{t('components.preview')}</Tab>
                    <Tab value="code">{t('components.code')}</Tab>
                </TabList>
            )}

            {(!code || tab === 'preview') && children}

            {code && tab === 'code' && (
                <pre style={{
                    backgroundColor: '#1e1e1e',
                    color: '#d4d4d4',
                    padding: '16px',
                    borderRadius: '8px',
                    overflowX: 'auto',
                    margin: 0,
                    fontSize: '13px',
                    lineHeight: 1.6,
                    fontFamily: "'Cascadia Code', 'Fira Code', Consolas, monospace",
                    whiteSpace: 'pre',
                }}>
                    <code>{code}</code>
                </pre>
            )}

            <Divider />
        </div>
    )
}
