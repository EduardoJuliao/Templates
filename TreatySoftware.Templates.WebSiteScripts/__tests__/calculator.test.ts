/**
 * Example Jest tests for the Calculator class
 */

import { Calculator, initCalculatorForm } from "../src/Example/calculator";

describe("Calculator", () => {
    let calculator: Calculator;

    beforeEach(() => {
        calculator = new Calculator();
    });

    describe("add", () => {
        it("should add two positive numbers", () => {
            expect(calculator.add(2, 3)).toBe(5);
        });

        it("should add negative numbers", () => {
            expect(calculator.add(-2, -3)).toBe(-5);
        });

        it("should add decimals", () => {
            expect(calculator.add(1.5, 2.5)).toBe(4);
        });
    });

    describe("subtract", () => {
        it("should subtract two numbers", () => {
            expect(calculator.subtract(5, 3)).toBe(2);
        });

        it("should return negative when subtracting larger from smaller", () => {
            expect(calculator.subtract(3, 5)).toBe(-2);
        });
    });

    describe("multiply", () => {
        it("should multiply two numbers", () => {
            expect(calculator.multiply(4, 5)).toBe(20);
        });

        it("should return zero when multiplying by zero", () => {
            expect(calculator.multiply(5, 0)).toBe(0);
        });
    });

    describe("divide", () => {
        it("should divide two numbers", () => {
            expect(calculator.divide(10, 2)).toBe(5);
        });

        it("should throw error when dividing by zero", () => {
            expect(() => calculator.divide(10, 0)).toThrow("Cannot divide by zero");
        });

        it("should handle decimal results", () => {
            expect(calculator.divide(5, 2)).toBe(2.5);
        });
    });

    describe("roundToNearest", () => {
        it("should round to nearest 0.5", () => {
            expect(calculator.roundToNearest(2.3, 0.5)).toBe(2.5);
            expect(calculator.roundToNearest(2.2, 0.5)).toBe(2);
            expect(calculator.roundToNearest(2.75, 0.5)).toBe(3);
        });

        it("should round to nearest integer", () => {
            expect(calculator.roundToNearest(2.3, 1)).toBe(2);
            expect(calculator.roundToNearest(2.6, 1)).toBe(3);
        });
    });

    describe("getLastResult", () => {
        it("should return the last calculated result", () => {
            calculator.add(5, 3);
            expect(calculator.getLastResult()).toBe(8);

            calculator.multiply(2, 4);
            expect(calculator.getLastResult()).toBe(8);
        });

        it("should return 0 before any calculation", () => {
            expect(calculator.getLastResult()).toBe(0);
        });
    });
});

describe("initCalculatorForm", () => {
    beforeEach(() => {
        document.body.innerHTML = '<form id="test-form"></form>';
    });

    afterEach(() => {
        document.body.innerHTML = "";
    });

    it("should initialize without error when form exists", () => {
        expect(() => {
            initCalculatorForm("test-form");
        }).not.toThrow();
    });

    it("should log warning when form does not exist", () => {
        const consoleSpy = jest.spyOn(console, "warn").mockImplementation();

        initCalculatorForm("non-existent");

        expect(consoleSpy).toHaveBeenCalledWith(
            "Calculator form with ID 'non-existent' not found"
        );

        consoleSpy.mockRestore();
    });
});
