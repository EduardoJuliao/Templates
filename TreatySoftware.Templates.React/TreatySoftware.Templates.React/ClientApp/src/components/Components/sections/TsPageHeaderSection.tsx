import React from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Text, tokens } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'
import { TsPageHeader } from '../../Common/TsPageHeader'

export function TsPageHeaderSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.tsPageHeader')} code={SNIPPETS.tsPageHeader} sectionRef={sectionRef}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>With breadcrumbs and actions</Text>
            <TsPageHeader
                title="My Projects"
                subtitle="Manage and track all your active projects"
                breadcrumbs={[
                    { label: 'Home' },
                    { label: 'Dashboard' },
                    { label: 'Projects' },
                ]}
                actions={
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <Button appearance="outline">Export</Button>
                        <Button appearance="primary">New Project</Button>
                    </div>
                }
            />

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Title only</Text>
            <TsPageHeader title="Simple Page Title" />

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>With subtitle, no breadcrumbs</Text>
            <TsPageHeader
                title="User Settings"
                subtitle="Manage your account preferences and notifications"
                actions={<Button appearance="primary">Save Changes</Button>}
            />
        </Section>
    )
}
