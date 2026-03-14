import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, tokens } from '@fluentui/react-components'
import { Rating, RatingDisplay } from '@fluentui/react-rating-preview'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function RatingSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()
    const [ratingValue, setRatingValue] = useState(3)

    return (
        <Section title={t('components.sections.rating')} code={SNIPPETS.rating} sectionRef={sectionRef}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Interactive rating</Text>
            <div className={row.row}>
                <Rating
                    value={ratingValue}
                    onChange={(_, data) => setRatingValue(data.value)}
                />
                <Text size={300}>Selected: {ratingValue}/5</Text>
            </div>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Read-only display</Text>
            <div className={row.column}>
                <div className={row.row}>
                    <RatingDisplay value={4.5} />
                    <Text size={300}>4.5 (128 reviews)</Text>
                </div>
                <div className={row.row}>
                    <RatingDisplay value={3.2} compact />
                    <Text size={300}>3.2 compact</Text>
                </div>
            </div>

            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Max values</Text>
            <div className={row.column}>
                <Rating max={5} defaultValue={3} />
                <Rating max={10} defaultValue={7} />
            </div>
        </Section>
    )
}
