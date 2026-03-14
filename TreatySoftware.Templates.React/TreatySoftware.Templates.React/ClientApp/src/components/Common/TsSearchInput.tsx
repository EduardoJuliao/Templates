import { useState, useEffect, useRef } from 'react'
import { makeStyles, Input, Button, Spinner } from '@fluentui/react-components'
import { Dismiss16Regular, Search16Regular } from '@fluentui/react-icons'

const useStyles = makeStyles({
    wrapper: {
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        width: '100%',
    },
})

export interface TsSearchInputProps {
    value: string
    onChange: (value: string) => void
    placeholder?: string
    debounceMs?: number
    loading?: boolean
    disabled?: boolean
}

export function useDebouncedValue<T>(value: T, delay: number): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value)
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay)
        return () => clearTimeout(handler)
    }, [value, delay])
    return debouncedValue
}

export function TsSearchInput({
    value,
    onChange,
    placeholder = 'Search...',
    debounceMs = 300,
    loading = false,
    disabled = false,
}: TsSearchInputProps) {
    const styles = useStyles()
    const [internalValue, setInternalValue] = useState(value)
    const debouncedValue = useDebouncedValue(internalValue, debounceMs)
    const isFirstRender = useRef(true)

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false
            return
        }
        onChange(debouncedValue)
    }, [debouncedValue]) // eslint-disable-line react-hooks/exhaustive-deps

    // Sync external value changes
    useEffect(() => {
        setInternalValue(value)
    }, [value])

    return (
        <Input
            className={styles.wrapper}
            value={internalValue}
            onChange={(_, d) => setInternalValue(d.value)}
            placeholder={placeholder}
            disabled={disabled}
            contentBefore={loading ? <Spinner size="tiny" /> : <Search16Regular />}
            contentAfter={
                internalValue ? (
                    <Button
                        appearance="transparent"
                        size="small"
                        icon={<Dismiss16Regular />}
                        onClick={() => {
                            setInternalValue('')
                            onChange('')
                        }}
                        aria-label="Clear search"
                    />
                ) : undefined
            }
        />
    )
}
