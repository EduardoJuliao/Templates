import { useTranslation } from 'react-i18next'
import { Text, Card, CardHeader } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function CardsSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.cards')} code={SNIPPETS.cards} sectionRef={sectionRef}>
            <div className={row.cardGrid}>
                <Card>
                    <CardHeader header={<Text weight="semibold">Default Card</Text>} description="Elevated appearance" />
                    <Text size={300} className={row.cardBody}>The default card uses an elevated shadow to stand out from the background.</Text>
                </Card>
                <Card appearance="outline">
                    <CardHeader header={<Text weight="semibold">Outline Card</Text>} description="Border appearance" />
                    <Text size={300} className={row.cardBody}>An outlined card uses a border instead of a shadow.</Text>
                </Card>
                <Card appearance="subtle">
                    <CardHeader header={<Text weight="semibold">Subtle Card</Text>} description="Minimal appearance" />
                    <Text size={300} className={row.cardBody}>A subtle card blends with the background for low-emphasis content.</Text>
                </Card>
            </div>
        </Section>
    )
}
