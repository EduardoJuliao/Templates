import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { InteractionTag, InteractionTagPrimary, TagGroup, Text, tokens } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function InteractionTagSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()
    const [tags, setTags] = useState(['React', 'TypeScript', 'Fluent UI', 'Vite', 'ASP.NET Core'])

    return (
        <Section title={t('components.sections.interactionTag')} code={SNIPPETS.interactionTag} sectionRef={sectionRef}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Static interaction tags</Text>
            <TagGroup>
                {['React', 'TypeScript', 'Fluent UI'].map(tag => (
                    <InteractionTag key={tag}>
                        <InteractionTagPrimary>{tag}</InteractionTagPrimary>
                    </InteractionTag>
                ))}
            </TagGroup>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Dismissible tags</Text>
            <TagGroup onDismiss={(_, data) => setTags(prev => prev.filter(t => t !== data.value))}>
                {tags.map(tag => (
                    <InteractionTag key={tag} value={tag} dismissible>
                        <InteractionTagPrimary>{tag}</InteractionTagPrimary>
                    </InteractionTag>
                ))}
            </TagGroup>
            {tags.length === 0 && (
                <Text size={300} style={{ color: tokens.colorNeutralForeground3 }}>All tags dismissed</Text>
            )}
        </Section>
    )
}
