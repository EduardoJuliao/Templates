import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Text, tokens } from '@fluentui/react-components'
import { Section } from '../Section'
import { useRowStyles } from '../useRowStyles'
import { SNIPPETS } from '../snippets'
import { TsFileUpload } from '../../Common/TsFileUpload'

export function TsFileUploadSection({ sectionRef }: { sectionRef: React.RefObject<HTMLDivElement> }) {
    const row = useRowStyles()
    const { t } = useTranslation()
    const [uploadedFiles, setUploadedFiles] = useState<File[]>([])

    return (
        <Section title={t('components.sections.tsFileUpload')} code={SNIPPETS.tsFileUpload} sectionRef={sectionRef}>
            <div className={row.column}>
                <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
                    Single file, any type:
                </Text>
                <TsFileUpload
                    onFilesSelected={setUploadedFiles}
                />

                <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
                    Multiple files, images only, max 5MB:
                </Text>
                <TsFileUpload
                    accept="image/*"
                    multiple
                    maxSizeMB={5}
                    onFilesSelected={setUploadedFiles}
                    dragText="Drag & drop images here (max 5MB each)"
                />
            </div>
            {uploadedFiles.length > 0 && (
                <Text size={300} style={{ color: tokens.colorNeutralForeground2 }}>
                    {uploadedFiles.length} file(s) selected
                </Text>
            )}
        </Section>
    )
}
