const DISPLAY_PRECISION = 18;

// Store calculations as exact fractions of whole numbers.
function makeFraction(numerator, denominator) {
    if (denominator < 0n) {
        numerator = -numerator;
        denominator = -denominator;
    }

    // Reduce the fraction so its numerator and denominator stay small.
    let a = numerator < 0n ? -numerator : numerator;
    let b = denominator;

    while (b !== 0n) {
        const remainder = a % b;
        a = b;
        b = remainder;
    }

    return {
        numerator: numerator / a,
        denominator: denominator / a
    };
}

function parseDecimal(text) {
    const [whole, fraction = ''] = text.split('.');
    const numerator = BigInt(whole + fraction);
    const denominator = 10n ** BigInt(fraction.length);

    return makeFraction(numerator, denominator);
}

function calculateFraction(first, operator, second) {
    const a = first.numerator;
    const b = first.denominator;
    const c = second.numerator;
    const d = second.denominator;

    if (operator === '+') {
        return makeFraction(a * d + c * b, b * d);
    } else if (operator === '−') {
        return makeFraction(a * d - c * b, b * d);
    } else if (operator === '×') {
        return makeFraction(a * c, b * d);
    } else if (operator === '÷') {
        if (c === 0n) {
            return null;
        }

        return makeFraction(a * d, b * c);
    }
}

function formatFraction(fraction) {
    if (fraction.numerator === 0n) {
        return '0';
    }

    const negative = fraction.numerator < 0n;
    const numerator = negative ? -fraction.numerator : fraction.numerator;
    const denominator = fraction.denominator;

    // Find the decimal position without converting to a floating-point number.
    let exponent = numerator.toString().length - denominator.toString().length;
    const exponentScale = 10n ** BigInt(Math.abs(exponent));

    if (exponent >= 0 && numerator < denominator * exponentScale) {
        exponent--;
    } else if (exponent < 0 && numerator * exponentScale < denominator) {
        exponent--;
    }

    // Round only the displayed digits. The original fraction remains exact.
    const scale = DISPLAY_PRECISION - 1 - exponent;
    const scaledNumerator = numerator * 10n ** BigInt(Math.max(scale, 0));
    const scaledDenominator = denominator * 10n ** BigInt(Math.max(-scale, 0));
    let digits = scaledNumerator / scaledDenominator;
    const remainder = scaledNumerator % scaledDenominator;
    const isRounded = remainder !== 0n;

    if (remainder * 2n >= scaledDenominator) {
        digits++;
    }

    if (digits >= 10n ** BigInt(DISPLAY_PRECISION)) {
        digits /= 10n;
        exponent++;
    }

    const significantDigits = digits.toString().replace(/0+$/, '');
    const decimalPosition = exponent + 1;
    let formatted;

    if (exponent >= DISPLAY_PRECISION || exponent < -6) {
        const rest = significantDigits.slice(1);
        const mantissa = rest ? significantDigits[0] + '.' + rest : significantDigits[0];
        const exponentSign = exponent >= 0 ? '+' : '';
        formatted = mantissa + 'e' + exponentSign + exponent;
    } else if (decimalPosition <= 0) {
        formatted = '0.' + '0'.repeat(-decimalPosition) + significantDigits;
    } else if (decimalPosition >= significantDigits.length) {
        formatted = significantDigits.padEnd(decimalPosition, '0');
    } else {
        formatted = significantDigits.slice(0, decimalPosition) + '.' + significantDigits.slice(decimalPosition);
    }

    const approximation = isRounded ? '≈ ' : '';
    const sign = negative ? '-' : '';
    return approximation + sign + formatted;
}
