import React from 'react'
import { useTranslation } from 'react-i18next'
import {
    Overflow, OverflowItem, Button, Menu, MenuItem, MenuList, MenuPopover, MenuTrigger,
    useOverflowMenu, useIsOverflowItemVisible, Text, tokens
} from '@fluentui/react-components'
import { Section } from '../Section'
import { SNIPPETS } from '../snippets'

const OVERFLOW_ITEMS = [
    { id: '1', label: 'Dashboard' },
    { id: '2', label: 'Projects' },
    { id: '3', label: 'Settings' },
    { id: '4', label: 'Analytics' },
    { id: '5', label: 'Reports' },
    { id: '6', label: 'Notifications' },
    { id: '7', label: 'Help' },
]

function OverflowMenu({ items }: { items: typeof OVERFLOW_ITEMS }) {
    const { ref, overflowCount, isOverflowing } = useOverflowMenu<HTMLButtonElement>()

    if (!isOverflowing) return null

    return (
        <Menu>
            <MenuTrigger>
                <Button ref={ref} appearance="outline" size="small">
                    +{overflowCount} more
                </Button>
            </MenuTrigger>
            <MenuPopover>
                <MenuList>
                    {items.map(item => (
                        <OverflowMenuItemWrapper key={item.id} id={item.id} label={item.label} />
                    ))}
                </MenuList>
            </MenuPopover>
        </Menu>
    )
}

function OverflowMenuItemWrapper({ id, label }: { id: string; label: string }) {
    const isVisible = useIsOverflowItemVisible(id)
    if (isVisible) return null
    return <MenuItem>{label}</MenuItem>
}

export function OverflowSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.overflow')} code={SNIPPETS.overflow} sectionRef={sectionRef}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
                Resize the window to see items collapse into the overflow menu
            </Text>
            <Overflow>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {OVERFLOW_ITEMS.map(item => (
                        <OverflowItem key={item.id} id={item.id}>
                            <Button appearance="outline" size="small">{item.label}</Button>
                        </OverflowItem>
                    ))}
                    <OverflowMenu items={OVERFLOW_ITEMS} />
                </div>
            </Overflow>
        </Section>
    )
}
