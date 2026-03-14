import { useTranslation } from 'react-i18next'
import { Button, Tooltip } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function TooltipSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.tooltip')} code={SNIPPETS.tooltip} sectionRef={sectionRef}>
            <div className={row.row}>
                <Tooltip content="Default tooltip" relationship="label">
                    <Button>Hover me</Button>
                </Tooltip>
                <Tooltip content="Appears above" positioning="above" relationship="label">
                    <Button appearance="outline">Above</Button>
                </Tooltip>
                <Tooltip content="Appears below" positioning="below" relationship="label">
                    <Button appearance="outline">Below</Button>
                </Tooltip>
                <Tooltip content="Appears to the left" positioning="before" relationship="label">
                    <Button appearance="outline">Left</Button>
                </Tooltip>
                <Tooltip content="Appears to the right" positioning="after" relationship="label">
                    <Button appearance="outline">Right</Button>
                </Tooltip>
            </div>
        </Section>
    )
}
