/**
 * Example TypeScript module demonstrating a pattern that works with both:
 * - Jest testing (CommonJS modules)
 * - Browser IIFE output (global namespace)
 *
 * This file will be compiled to:
 * - dist/Example/calculator.js (bundled IIFE)
 * - dist/Example/calculator.min.js (minified version)
 */

/**
 * A simple calculator class demonstrating TypeScript features
 */
export class Calculator {
    private lastResult: number = 0;

    /**
     * Adds two numbers together
     * @param a First number
     * @param b Second number
     * @returns The sum of a and b
     */
    public add(a: number, b: number): number {
        this.lastResult = a + b;
        return this.lastResult;
    }

    /**
     * Subtracts b from a
     * @param a First number
     * @param b Second number
     * @returns The difference of a and b
     */
    public subtract(a: number, b: number): number {
        this.lastResult = a - b;
        return this.lastResult;
    }

    /**
     * Multiplies two numbers
     * @param a First number
     * @param b Second number
     * @returns The product of a and b
     */
    public multiply(a: number, b: number): number {
        this.lastResult = a * b;
        return this.lastResult;
    }

    /**
     * Divides a by b
     * @param a Dividend
     * @param b Divisor
     * @returns The quotient of a and b
     * @throws Error if b is zero
     */
    public divide(a: number, b: number): number {
        if (b === 0) {
            throw new Error("Cannot divide by zero");
        }
        this.lastResult = a / b;
        return this.lastResult;
    }

    /**
     * Rounds a number to the nearest specified increment
     * @param value The value to round
     * @param increment The increment to round to (e.g., 0.5 for nearest half)
     * @returns The rounded value
     */
    public roundToNearest(value: number, increment: number): number {
        this.lastResult = Math.round(value / increment) * increment;
        return this.lastResult;
    }

    /**
     * Gets the last calculated result
     * @returns The last result
     */
    public getLastResult(): number {
        return this.lastResult;
    }
}

/**
 * Initializes the calculator on a form
 * @param formId The ID of the form element
 */
export function initCalculatorForm(formId: string): void {
    const form = document.getElementById(formId);
    if (!form) {
        console.warn(`Calculator form with ID '${formId}' not found`);
        return;
    }

    const calculator = new Calculator();
    console.log("Calculator initialized on form:", formId);

    // Example: Bind to form submission
    form.addEventListener("submit", (e: Event) => {
        e.preventDefault();
        // Add your form handling logic here
    });
}

// Attach to global namespace for browser IIFE usage
// This allows usage like: TreatySoftware.Example.Calculator
declare global {
    interface Window {
        TreatySoftware: typeof TreatySoftware;
    }
}

const TreatySoftware = {
    Example: {
        Calculator,
        initCalculatorForm
    }
};

if (typeof window !== "undefined") {
    window.TreatySoftware = window.TreatySoftware || TreatySoftware;
    window.TreatySoftware.Example = TreatySoftware.Example;
}
