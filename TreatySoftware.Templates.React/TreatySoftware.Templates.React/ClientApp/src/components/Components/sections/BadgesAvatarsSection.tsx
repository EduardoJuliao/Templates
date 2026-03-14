import { useTranslation } from 'react-i18next'
import { tokens, Text, Badge, CounterBadge, Avatar, Persona } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function BadgesAvatarsSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.badgesAvatars')} code={SNIPPETS.badgesAvatars} sectionRef={sectionRef}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Badge colours</Text>
            <div className={row.row}>
                <Badge appearance="filled" color="brand">Brand</Badge>
                <Badge appearance="filled" color="success">Success</Badge>
                <Badge appearance="filled" color="warning">Warning</Badge>
                <Badge appearance="filled" color="danger">Danger</Badge>
                <Badge appearance="filled" color="informative">Informative</Badge>
                <Badge appearance="outline">Outline</Badge>
                <Badge appearance="tint" color="success">Tint</Badge>
                <Badge appearance="ghost" color="brand">Ghost</Badge>
            </div>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Counter badges</Text>
            <div className={row.row}>
                <CounterBadge count={3} color="brand" />
                <CounterBadge count={12} color="danger" />
                <CounterBadge count={99} color="warning" />
                <CounterBadge count={0} showZero color="informative" />
            </div>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Avatars with presence</Text>
            <div className={row.row}>
                <Avatar name="John Doe" />
                <Avatar name="Jane Smith" color="colorful" />
                <Avatar name="Bob J" badge={{ status: 'available' }} />
                <Avatar name="Alice B" badge={{ status: 'busy' }} />
                <Avatar name="Charlie D" badge={{ status: 'away' }} />
                <Avatar name="Eve F" badge={{ status: 'offline' }} />
            </div>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>Persona</Text>
            <div className={row.row}>
                <Persona name="John Doe" secondaryText="Developer" presence={{ status: 'available' }} size="medium" />
                <Persona name="Jane Smith" secondaryText="Designer" presence={{ status: 'busy' }} size="medium" />
            </div>
        </Section>
    )
}
