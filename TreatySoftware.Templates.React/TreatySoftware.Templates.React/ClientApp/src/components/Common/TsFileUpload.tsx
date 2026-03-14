import { useState, useRef } from 'react'
import { makeStyles, tokens, Text, Button } from '@fluentui/react-components'
import { Dismiss16Regular } from '@fluentui/react-icons'

const useStyles = makeStyles({
    dropZone: {
        border: `2px dashed ${tokens.colorNeutralStroke1}`,
        borderRadius: tokens.borderRadiusMedium,
        padding: `${tokens.spacingVerticalXXL} ${tokens.spacingHorizontalXXL}`,
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'border-color 0.15s, background-color 0.15s',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: tokens.spacingVerticalS,
    },
    dropZoneActive: {
        borderColor: tokens.colorBrandStroke1,
        backgroundColor: tokens.colorBrandBackground2,
    },
    fileList: {
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacingVerticalXS,
        marginTop: tokens.spacingVerticalS,
    },
    fileItem: {
        display: 'flex',
        alignItems: 'center',
        gap: tokens.spacingHorizontalS,
        padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS}`,
        borderRadius: tokens.borderRadiusMedium,
        backgroundColor: tokens.colorNeutralBackground2,
    },
    fileName: {
        flex: 1,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
    },
    errorText: {
        color: tokens.colorStatusDangerForeground1,
    },
})

export interface TsFileUploadProps {
    accept?: string
    multiple?: boolean
    maxSizeMB?: number
    onFilesSelected: (files: File[]) => void
    dragText?: string
    browseText?: string
}

export function TsFileUpload({
    accept,
    multiple = false,
    maxSizeMB,
    onFilesSelected,
    dragText = 'Drag & drop files here, or click to browse',
    browseText = 'Browse',
}: TsFileUploadProps) {
    const styles = useStyles()
    const inputRef = useRef<HTMLInputElement>(null)
    const [isDragOver, setIsDragOver] = useState(false)
    const [selectedFiles, setSelectedFiles] = useState<File[]>([])
    const [errors, setErrors] = useState<string[]>([])

    const processFiles = (fileList: FileList | null) => {
        if (!fileList) return
        const files = Array.from(fileList)
        const newErrors: string[] = []
        const validFiles: File[] = []

        files.forEach(file => {
            if (maxSizeMB && file.size > maxSizeMB * 1024 * 1024) {
                newErrors.push(`File '${file.name}' exceeds the ${maxSizeMB}MB limit`)
            } else {
                validFiles.push(file)
            }
        })

        setErrors(newErrors)
        if (validFiles.length > 0) {
            const updated = multiple ? [...selectedFiles, ...validFiles] : validFiles
            setSelectedFiles(updated)
            onFilesSelected(updated)
        }
    }

    const removeFile = (index: number) => {
        const updated = selectedFiles.filter((_, i) => i !== index)
        setSelectedFiles(updated)
        onFilesSelected(updated)
    }

    return (
        <div>
            <div
                className={`${styles.dropZone} ${isDragOver ? styles.dropZoneActive : ''}`}
                onClick={() => inputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setIsDragOver(true) }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={e => {
                    e.preventDefault()
                    setIsDragOver(false)
                    processFiles(e.dataTransfer.files)
                }}
            >
                <Text size={400}>📂</Text>
                <Text size={300}>{dragText}</Text>
                <Button appearance="outline" size="small" onClick={e => { e.stopPropagation(); inputRef.current?.click() }}>
                    {browseText}
                </Button>
            </div>

            <input
                ref={inputRef}
                type="file"
                accept={accept}
                multiple={multiple}
                style={{ display: 'none' }}
                onChange={e => processFiles(e.target.files)}
            />

            {errors.map((err, i) => (
                <Text key={i} size={200} className={styles.errorText}>{err}</Text>
            ))}

            {selectedFiles.length > 0 && (
                <div className={styles.fileList}>
                    {selectedFiles.map((file, i) => (
                        <div key={i} className={styles.fileItem}>
                            <Text size={300} className={styles.fileName}>{file.name}</Text>
                            <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
                                {(file.size / 1024).toFixed(0)} KB
                            </Text>
                            <Button
                                appearance="transparent"
                                size="small"
                                icon={<Dismiss16Regular />}
                                onClick={() => removeFile(i)}
                                aria-label={`Remove ${file.name}`}
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
