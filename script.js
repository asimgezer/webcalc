const display = document.getElementById('result');
const expression = document.getElementById('expression');
const MAX_INPUT_DIGITS = 18;

let currentNumber = '0';
let currentResult = null;
let firstNumber = null;
let firstNumberText = '';
let operator = null;
let waitingForNumber = false;
let inputLimitReached = false;

function startNewNumber() {
    currentNumber = '0';
    currentResult = null;
    waitingForNumber = false;
    inputLimitReached = false;

    if (operator === null) {
        expression.textContent = '';
    }
}

function enterNumber(digit) {
    if (inputLimitReached) {
        return;
    }

    if (waitingForNumber || currentNumber === 'Error') {
        startNewNumber();
    }

    if (digit === '.') {
        if (!currentNumber.includes('.')) {
            currentNumber += '.';
        }
    } else if (currentNumber === '0') {
        currentNumber = digit;
    } else if (currentNumber === '-0') {
        currentNumber = '-' + digit;
    } else if (currentNumber.replace(/[-.]/g, '').length >= MAX_INPUT_DIGITS) {
        inputLimitReached = true;
        expression.textContent = 'Maximum 18 digits. Delete to edit.';
    } else {
        currentNumber += digit;
    }

    refreshDisplay();
}

function toggleSign() {
    if (inputLimitReached) {
        return;
    }

    if (currentResult !== null && operator === null) {
        currentResult = makeFraction(-currentResult.numerator, currentResult.denominator);
        currentNumber = formatFraction(currentResult);
        expression.textContent = '';
    } else {
        if (waitingForNumber || currentNumber === 'Error') {
            startNewNumber();
        }

        if (currentNumber.startsWith('-')) {
            currentNumber = currentNumber.slice(1);
        } else {
            currentNumber = '-' + currentNumber;
        }
    }

    refreshDisplay();
}

function selectOperator(nextOperator) {
    if (inputLimitReached) {
        return;
    }

    if (operator !== null && !waitingForNumber) {
        calculate();
    }

    if (currentNumber === 'Error') {
        return;
    }

    firstNumber = currentResult ?? parseDecimal(currentNumber);
    firstNumberText = currentNumber;
    operator = nextOperator;
    waitingForNumber = true;
    expression.textContent = firstNumberText + ' ' + operator;
    refreshDisplay();
}

function calculate() {
    if (operator === null || waitingForNumber || inputLimitReached) {
        return;
    }

    const secondNumber = parseDecimal(currentNumber);
    currentResult = calculateFraction(firstNumber, operator, secondNumber);
    expression.textContent = firstNumberText + ' ' + operator + ' ' + currentNumber + ' =';

    if (currentResult === null) {
        currentNumber = 'Error';
        expression.textContent = 'Cannot divide by zero';
    } else {
        currentNumber = formatFraction(currentResult);
    }

    firstNumber = null;
    firstNumberText = '';
    operator = null;
    waitingForNumber = true;
    refreshDisplay();
}

function clearCalculator() {
    currentNumber = '0';
    currentResult = null;
    firstNumber = null;
    firstNumberText = '';
    operator = null;
    waitingForNumber = false;
    inputLimitReached = false;
    expression.textContent = '';
    refreshDisplay();
}

function deleteDigit() {
    if (waitingForNumber || currentNumber === 'Error') {
        return;
    }

    if (inputLimitReached) {
        inputLimitReached = false;
        expression.textContent = operator === null ? '' : firstNumberText + ' ' + operator;
    }

    currentNumber = currentNumber.slice(0, -1);

    if (currentNumber === '' || currentNumber === '-') {
        currentNumber = '0';
    }

    refreshDisplay();
}

function refreshDisplay() {
    display.textContent = currentNumber;
    fitDisplay();
}

function fitText(element) {
    // Measure the text at its normal size, then shrink it only when needed.
    element.style.fontSize = '';

    if (element.clientWidth === 0) {
        return;
    }

    const textRange = document.createRange();
    textRange.selectNodeContents(element);
    const textWidth = textRange.getBoundingClientRect().width;

    if (textWidth > element.clientWidth) {
        const fontSize = parseFloat(window.getComputedStyle(element).fontSize);
        const fittedSize = fontSize * element.clientWidth / textWidth;
        element.style.fontSize = Math.max(10, Math.floor(fittedSize)) + 'px';
    }
}

function fitDisplay() {
    fitText(expression);
    fitText(display);
}

window.addEventListener('resize', fitDisplay);
fitDisplay();
