import React from 'react'
import { useTranslation } from 'react-i18next'
import { Skeleton, SkeletonItem, Text, tokens } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function SkeletonSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.skeleton')} code={SNIPPETS.skeleton} sectionRef={sectionRef}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Card loading skeleton</Text>
            <Skeleton style={{ maxWidth: '360px' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
                    <SkeletonItem shape="circle" size={40} />
                    <div style={{ flex: 1 }}>
                        <SkeletonItem size={16} style={{ width: '40%', marginBottom: '6px' }} />
                        <SkeletonItem size={12} style={{ width: '60%' }} />
                    </div>
                </div>
                <SkeletonItem size={16} style={{ width: '100%', marginBottom: '6px' }} />
                <SkeletonItem size={16} style={{ width: '90%', marginBottom: '6px' }} />
                <SkeletonItem size={16} style={{ width: '75%' }} />
            </Skeleton>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Shape variants</Text>
            <div className={row.row}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-start' }}>
                    <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>rectangle (default)</Text>
                    <SkeletonItem shape="rectangle" size={16} style={{ width: '120px' }} />
                    <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>circle</Text>
                    <SkeletonItem shape="circle" size={32} />
                    <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>square</Text>
                    <SkeletonItem shape="square" size={32} />
                </div>
            </div>
        </Section>
    )
}
