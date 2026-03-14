import { useTranslation } from 'react-i18next'
import {
    Field, Spinner, ProgressBar, MessageBar, MessageBarTitle, MessageBarBody
} from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function FeedbackSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.feedback')} code={SNIPPETS.feedback} sectionRef={sectionRef}>
            <div className={row.row}>
                <Spinner size="tiny" label="Tiny" />
                <Spinner size="extra-small" label="Extra small" />
                <Spinner size="small" label="Small" />
                <Spinner size="medium" label="Medium" />
            </div>
            <Field label="Progress (65%)">
                <ProgressBar value={0.65} />
            </Field>
            <Field label="Indeterminate">
                <ProgressBar />
            </Field>
            <MessageBar intent="success">
                <MessageBarBody><MessageBarTitle>Success</MessageBarTitle>Your changes have been saved successfully.</MessageBarBody>
            </MessageBar>
            <MessageBar intent="warning">
                <MessageBarBody><MessageBarTitle>Warning</MessageBarTitle>This action may have unintended side effects.</MessageBarBody>
            </MessageBar>
            <MessageBar intent="error">
                <MessageBarBody><MessageBarTitle>Error</MessageBarTitle>Something went wrong. Please try again later.</MessageBarBody>
            </MessageBar>
            <MessageBar intent="info">
                <MessageBarBody><MessageBarTitle>Info</MessageBarTitle>Here is some useful contextual information.</MessageBarBody>
            </MessageBar>
        </Section>
    )
}
