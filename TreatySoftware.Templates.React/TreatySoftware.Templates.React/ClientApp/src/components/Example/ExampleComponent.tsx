import { useState } from 'react'
import {
    Button,
    Card,
    CardHeader,
    Text,
    makeStyles,
    tokens,
} from '@fluentui/react-components'

const useStyles = makeStyles({
    root: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: tokens.spacingVerticalL,
        padding: tokens.spacingVerticalXXL,
    },
    card: {
        maxWidth: '400px',
        width: '100%',
    },
    counter: {
        fontSize: tokens.fontSizeBase600,
        fontWeight: tokens.fontWeightBold,
        textAlign: 'center',
        display: 'block',
        padding: tokens.spacingVerticalM,
    },
})

export function ExampleComponent() {
    const styles = useStyles()
    const [count, setCount] = useState(0)

    return (
        <div className={styles.root}>
            <Card className={styles.card}>
                <CardHeader
                    header={<Text weight="semibold">Example Component</Text>}
                    description="A Fluent UI v9 component from the TreatySoftware React template"
                />
                <Text className={styles.counter}>{count}</Text>
                <Button
                    appearance="primary"
                    onClick={() => setCount((c) => c + 1)}
                >
                    Increment
                </Button>
            </Card>
        </div>
    )
}
