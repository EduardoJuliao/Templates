import React from 'react'
import { useTranslation } from 'react-i18next'
import { Tree, TreeItem, TreeItemLayout, Text, tokens } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'

export function TreeSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()

    return (
        <Section title={t('components.sections.tree')} code={SNIPPETS.tree} sectionRef={sectionRef}>
            <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>File system tree</Text>
            <Tree aria-label="File system">
                <TreeItem itemType="branch">
                    <TreeItemLayout>src</TreeItemLayout>
                    <Tree>
                        <TreeItem itemType="branch">
                            <TreeItemLayout>components</TreeItemLayout>
                            <Tree>
                                <TreeItem itemType="leaf">
                                    <TreeItemLayout>App.tsx</TreeItemLayout>
                                </TreeItem>
                                <TreeItem itemType="leaf">
                                    <TreeItemLayout>AppNavbar.tsx</TreeItemLayout>
                                </TreeItem>
                            </Tree>
                        </TreeItem>
                        <TreeItem itemType="branch">
                            <TreeItemLayout>i18n</TreeItemLayout>
                            <Tree>
                                <TreeItem itemType="leaf">
                                    <TreeItemLayout>en.json</TreeItemLayout>
                                </TreeItem>
                                <TreeItem itemType="leaf">
                                    <TreeItemLayout>pt.json</TreeItemLayout>
                                </TreeItem>
                            </Tree>
                        </TreeItem>
                    </Tree>
                </TreeItem>
                <TreeItem itemType="leaf">
                    <TreeItemLayout>package.json</TreeItemLayout>
                </TreeItem>
            </Tree>
        </Section>
    )
}
