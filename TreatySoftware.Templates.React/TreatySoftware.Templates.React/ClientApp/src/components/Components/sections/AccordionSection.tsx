import { useTranslation } from 'react-i18next'
import { Text, Accordion, AccordionItem, AccordionHeader, AccordionPanel } from '@fluentui/react-components'
import { Section } from '../Section'
import { SNIPPETS } from '../snippets'

export function AccordionSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.accordion')} code={SNIPPETS.accordion} sectionRef={sectionRef}>
            <Accordion collapsible>
                <AccordionItem value="1">
                    <AccordionHeader>What is the BFF pattern?</AccordionHeader>
                    <AccordionPanel>
                        <Text>The Backend for Frontend (BFF) pattern involves creating a dedicated backend service for a specific frontend application.</Text>
                    </AccordionPanel>
                </AccordionItem>
                <AccordionItem value="2">
                    <AccordionHeader>How does SpaProxy work?</AccordionHeader>
                    <AccordionPanel>
                        <Text>In development, Microsoft.AspNetCore.SpaProxy starts the Vite dev server automatically and redirects browser requests to it.</Text>
                    </AccordionPanel>
                </AccordionItem>
                <AccordionItem value="3">
                    <AccordionHeader>Why Griffel for styling?</AccordionHeader>
                    <AccordionPanel>
                        <Text>Griffel is Microsoft's atomic CSS-in-JS solution used by Fluent UI v9. It generates minimal CSS at build time, supports design tokens, and enables zero-runtime theming.</Text>
                    </AccordionPanel>
                </AccordionItem>
            </Accordion>
        </Section>
    )
}
