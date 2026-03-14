import { useTranslation } from 'react-i18next'
import { Tag } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function TagsSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.tags')} code={SNIPPETS.tags} sectionRef={sectionRef}>
            <div className={row.row}>
                <Tag>Default</Tag>
                <Tag appearance="outline">Outline</Tag>
                <Tag appearance="brand">Brand</Tag>
                <Tag shape="circular">Circular</Tag>
                <Tag shape="circular" appearance="outline">Circular Outline</Tag>
            </div>
        </Section>
    )
}
