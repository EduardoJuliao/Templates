import React from 'react'
import { useTranslation } from 'react-i18next'
import { Breadcrumb, BreadcrumbItem, BreadcrumbButton, BreadcrumbDivider, Text, tokens } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function BreadcrumbSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.breadcrumb')} code={SNIPPETS.breadcrumb} sectionRef={sectionRef}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Basic breadcrumb</Text>
            <Breadcrumb>
                <BreadcrumbItem>
                    <BreadcrumbButton>Home</BreadcrumbButton>
                </BreadcrumbItem>
                <BreadcrumbDivider />
                <BreadcrumbItem>
                    <BreadcrumbButton>Section</BreadcrumbButton>
                </BreadcrumbItem>
                <BreadcrumbDivider />
                <BreadcrumbItem>
                    <BreadcrumbButton current>Current Page</BreadcrumbButton>
                </BreadcrumbItem>
            </Breadcrumb>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Larger size</Text>
            <Breadcrumb size="large">
                <BreadcrumbItem>
                    <BreadcrumbButton>Dashboard</BreadcrumbButton>
                </BreadcrumbItem>
                <BreadcrumbDivider />
                <BreadcrumbItem>
                    <BreadcrumbButton>Projects</BreadcrumbButton>
                </BreadcrumbItem>
                <BreadcrumbDivider />
                <BreadcrumbItem>
                    <BreadcrumbButton current>My Project</BreadcrumbButton>
                </BreadcrumbItem>
            </Breadcrumb>
        </Section>
    )
}
