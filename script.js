const display = document.getElementById('result');
const expression = document.getElementById('expression');

let currentNumber = '0';
let firstNumber = null;
let operator = null;
let waitingForNumber = false;

function enterNumber(digit) {
    if (waitingForNumber || currentNumber === 'Error') {
        currentNumber = '0';
        waitingForNumber = false;

        if (operator === null) {
            expression.textContent = '';
        }
    }

    if (digit === '.') {
        if (!currentNumber.includes('.')) {
            currentNumber += '.';
        }
    } else if (currentNumber === '0') {
        currentNumber = digit;
    } else {
        currentNumber += digit;
    }

    display.textContent = currentNumber;
}

function selectOperator(nextOperator) {
    if (operator !== null && !waitingForNumber) {
        calculate();
    }

    if (currentNumber === 'Error') {
        return;
    }

    firstNumber = Number(currentNumber);
    operator = nextOperator;
    waitingForNumber = true;
    expression.textContent = currentNumber + ' ' + operator;
}

function calculate() {
    if (operator === null || waitingForNumber) {
        return;
    }

    const secondNumber = Number(currentNumber);
    let result;

    if (operator === '+') {
        result = firstNumber + secondNumber;
    } else if (operator === '−') {
        result = firstNumber - secondNumber;
    } else if (operator === '×') {
        result = firstNumber * secondNumber;
    } else if (operator === '÷') {
        result = firstNumber / secondNumber;
    }

    expression.textContent = firstNumber + ' ' + operator + ' ' + currentNumber + ' =';

    if (!Number.isFinite(result)) {
        currentNumber = 'Error';

        if (operator === '÷' && secondNumber === 0) {
            expression.textContent = 'Cannot divide by zero';
        }
    } else if (Number.isInteger(result)) {
        currentNumber = String(result);
    } else {
        currentNumber = String(Number(result.toPrecision(15)));
    }

    firstNumber = null;
    operator = null;
    waitingForNumber = true;
    display.textContent = currentNumber;
}

function clearCalculator() {
    currentNumber = '0';
    firstNumber = null;
    operator = null;
    waitingForNumber = false;
    expression.textContent = '';
    display.textContent = currentNumber;
}

function deleteDigit() {
    if (waitingForNumber || currentNumber === 'Error') {
        return;
    }

    currentNumber = currentNumber.slice(0, -1) || '0';
    display.textContent = currentNumber;
}
