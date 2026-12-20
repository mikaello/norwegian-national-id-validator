/** Extended mode accepts both checksum schemes for birth numbers and D-numbers. */
export type ValidationMode = 'legacy' | 'extended';

export type NorwegianIdObject = {
  /** The ID this object was created with */
  idNumber: string;

  isValid: () => boolean;

  /**
   * A national identity number (birth number) is an ID number for you who
   * have a residence permit and are going to live in Norway for more than
   * six months.
   */
  isBirthNumber: () => boolean;

  /**
   * A D number is a temporary identification number that you get if you have
   * applied for protection (asylum), or if you have a residence permit and
   * are going to stay in Norway for less than six months.
   */
  isDNumber: () => boolean;

  /**
   * A H number is a number used for assistance, a unique identification of a
   * person that does not have a national ID or a D number or in cases where
   * this is not known. A H number contains information about age and gender.
   */
  isHNumber: () => boolean;

  /**
   * A FH number is used in health care to uniquely identify patients that
   * does not have a known national ID or D number. A FH number does not have
   * any information about age or gender.
   */
  isFhNumber: () => boolean;

  isMale: () => boolean;

  isFemale: () => boolean;

  age: () => number | undefined;

  birthDate: () => Date | undefined;
};

/**
 * Object-oriented API for Norwegian National ID Validator
 * @example
 * ```javascript
 * import { NorwegianId } from 'norwegian-national-id-validator';
 *
 * const valid = NorwegianId('0000000000');
 * ```
 * @param idNumber norwegian social security number
 * @param mode Use 'extended' for birth numbers and D-numbers that may be assigned from 2032.
 */
export const NorwegianId = (
  idNumber: string,
  mode: ValidationMode = 'legacy',
): NorwegianIdObject => {
  idNumber = idNumber.trim();
  const valid = validateNorwegianIdNumber(idNumber, mode);

  return {
    idNumber,
    isValid: () => valid,

    isBirthNumber: () =>
      valid && idNumberType(idNumber) == IDNumberType.BirthNumber,

    isDNumber: () => valid && idNumberType(idNumber) == IDNumberType.DNumber,

    isHNumber: () => valid && idNumberType(idNumber) == IDNumberType.HNumber,

    isFhNumber: () => valid && idNumberType(idNumber) == IDNumberType.FHNumber,
    isMale: () => valid && getGender(idNumber, mode) == Gender.Male,
    isFemale: () => valid && getGender(idNumber, mode) == Gender.Female,
    age: () =>
      valid ? possibleAgeOfPersonWithIdNumber(idNumber, mode) : undefined,
    birthDate: () =>
      valid ? possibleBirthDateOfIdNumber(idNumber, mode) : undefined,
  };
};

/**
 * Calculate the difference between two dates.
 * @param startDate Date instance
 * @param endDate Date instance
 * @private
 */
export function diffYears(startDate: Date, endDate: Date) {
  const yStart = startDate.getFullYear();
  const mStart = startDate.getMonth();
  const dStart = startDate.getDate();

  const yEnd = endDate.getFullYear();
  const mEnd = endDate.getMonth();
  const dEnd = endDate.getDate();

  // Feb 29 birthdays are observed on Feb 28 in non-leap years
  const isLeapYear = (y: number) =>
    (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const effectiveDEnd =
    mEnd === 1 && dEnd === 29 && !isLeapYear(yStart) ? 28 : dEnd;

  const diff = yStart - yEnd;
  if (mEnd > mStart || (mEnd === mStart && effectiveDEnd > dStart)) {
    return diff - 1;
  }

  return diff;
}

/**
 * Checks if a date is valid against another
 * @param date Date instance
 * @param expectedYear
 * @param expectedMonth
 * @param expectedDay
 */
export function isValidDate(
  date: Date,
  expectedYear: string,
  expectedMonth: string,
  expectedDay: string,
): boolean {
  return (
    date.getFullYear() === Number(expectedYear) &&
    date.getMonth() + 1 === Number(expectedMonth) &&
    date.getDate() === Number(expectedDay)
  );
}

/** In Norway there are several different ID numbers */
export enum IDNumberType {
  /**
   * A national identity number (birth number) is an ID number for you who
   * have a residence permit and are going to live in Norway for more than
   * six months.
   */
  BirthNumber,
  /**
   * A D number is a temporary identification number that you get if you have
   * applied for protection (asylum), or if you have a residence permit and
   * are going to stay in Norway for less than six months.
   */
  DNumber,
  /**
   * A H number is a number used for assistance, a unique identification of a
   * person that does not have a national ID or a D number or in cases where
   * this is not known. A H number contains information about age and gender.
   */
  HNumber,
  /**
   * A FH number is used in health care to uniquely identify patients that
   * does not have a known national ID or D number. A FH number does not have
   * any information about age or gender.
   */
  FHNumber,
}

/**
 * Gender inferred from legacy birth numbers, legacy D-numbers or H-numbers.
 */
export enum Gender {
  /** If the third last digit in the ID number is odd, it is a male */
  Male,
  /** If the third last digit in the ID number is even, it is a female */
  Female,
}

/**
 * Checks if the given value is a valid Norwegian national identity number.
 * @example
 * ```javascript
 * import { validateNorwegianIdNumber } from 'norwegian-national-id-validator';
 * const valid = validateNorwegianIdNumber(0000000000);
 * ```
 * @param idNumber social security number
 * @param mode Defaults to 'legacy'. Use 'extended' to accept both checksum schemes.
 * @returns `true` for valid, and `false` for invalid ID number.
 */
export function validateNorwegianIdNumber(
  idNumber: string,
  mode: ValidationMode = 'legacy',
): boolean {
  const trimmed = idNumber.trim();
  if (!isValidCheckDigits(trimmed, mode)) return false;
  const type = idNumberType(trimmed);
  if (type === IDNumberType.FHNumber) return true;
  if (type === IDNumberType.DNumber) {
    // Check the calendar independently of the century, allowing 29 February 00.
    return calendarDate(normalizeDNumber(trimmed), '20') !== undefined;
  }
  if (usesExtendedRules(type, mode)) {
    return calendarDate(trimmed, '20') !== undefined;
  }
  return legacyBirthDate(trimmed, type) !== undefined;
}

/**
 * Find possible age of person based of ID number
 * @param elevenDigits Identification number
 */
export function possibleAgesOfPersonWithIdNumber(
  elevenDigits: string,
  mode: ValidationMode = 'legacy',
): number[] {
  const possibleAge = possibleAgeOfPersonWithIdNumber(elevenDigits, mode);
  return possibleAge == null ? [] : [possibleAge];
}

/**
 * Returns the age of a person with given Norwegian national identity number.
 * Returns `undefined` when birth date could not be determined (e.g. for FH-numbers and invalid ID-numbers).
 * @param elevenDigits Identification number
 */
export function possibleAgeOfPersonWithIdNumber(
  elevenDigits: string,
  mode: ValidationMode = 'legacy',
): number | undefined {
  const birthDate = possibleBirthDateOfIdNumber(elevenDigits, mode);
  if (birthDate == null) {
    return undefined;
  }

  const years = diffYears(new Date(), birthDate);
  return years >= 0 ? years : undefined;
}

/**
 * Check whether a birth date can be inferred in this mode.
 * @param elevenDigits idNumber
 */
export function idNumberContainsBirthDate(
  elevenDigits: string,
  mode: ValidationMode = 'legacy',
): boolean {
  return possibleBirthDateOfIdNumber(elevenDigits, mode) !== undefined;
}

/**
 * Get possible birth date from ID number
 * @param elevenDigits IdNumber
 */
export function possibleBirthDateOfIdNumber(
  elevenDigits: string,
  mode: ValidationMode = 'legacy',
): Date | undefined {
  if (!isValidCheckDigits(elevenDigits, mode)) return undefined;
  const type = idNumberType(elevenDigits);
  if (usesExtendedRules(type, mode)) return undefined;
  return legacyBirthDate(elevenDigits, type);
}

function legacyBirthDate(
  elevenDigits: string,
  type: IDNumberType,
): Date | undefined {
  switch (type) {
    case IDNumberType.BirthNumber:
      return possibleBirthDateOfBirthNumber(elevenDigits);
    case IDNumberType.DNumber:
      return possibleBirthDateOfDNumber(elevenDigits);
    case IDNumberType.HNumber:
      return possibleBirthDateOfHNumber(elevenDigits);
  }
  return undefined;
}

/**
 * Get the ID number kind/type. This function does not validate, so
 * it should be combined with {@linkcode validateNorwegianIdNumber}.
 * @example
 * ```javascript
 * import { idNumberType, validateNorwegianIdNumber } from 'norwegian-national-id-validator';
 * if (validateNorwegianIdNumber(0000000000)) {
 *   const type = idNumberType(00000000000);
 * }
 * ```
 * @param elevenDigits IdNumber
 */
function idNumberType(elevenDigits: string): IDNumberType {
  const firstDigit = parseInt(elevenDigits[0]);
  if (firstDigit === 8 || firstDigit === 9) return IDNumberType.FHNumber;
  if (firstDigit >= 4 && firstDigit <= 7) return IDNumberType.DNumber;
  const thirdDigit = parseInt(elevenDigits[2]);
  if (thirdDigit === 4 || thirdDigit === 5) return IDNumberType.HNumber;
  else return IDNumberType.BirthNumber;
}

/**
 * Get possible birth date from BirthNumber
 * @param elevenDigits BirthNumber
 */
function possibleBirthDateOfBirthNumber(
  elevenDigits: string,
): Date | undefined {
  return getBirthDate(elevenDigits, IDNumberType.BirthNumber);
}

/**
 * Get possible birth date from HNumber
 * @param elevenDigits HNumber
 */
function possibleBirthDateOfHNumber(elevenDigits: string): Date | undefined {
  const correctedThirdDigit = (parseInt(elevenDigits[2]) - 4).toString();
  return getBirthDate(
    elevenDigits.slice(0, 2) + correctedThirdDigit + elevenDigits.slice(3, 11),
    IDNumberType.HNumber,
  );
}

/** Subtracts 40 from the day in a D-number. */
function normalizeDNumber(elevenDigits: string): string {
  const correctedFirstDigit = (parseInt(elevenDigits[0]) - 4).toString();
  return correctedFirstDigit + elevenDigits.slice(1, 11);
}

/**
 * Get possible birth date from DNumber
 * @param elevenDigits DNumber
 * @see https://skatteetaten.github.io/folkeregisteret-api-dokumentasjon/utvidelse-av-d-nummerserien/
 */
function possibleBirthDateOfDNumber(elevenDigits: string): Date | undefined {
  return getBirthDate(normalizeDNumber(elevenDigits), IDNumberType.DNumber);
}

/**
 * @private
 */
function getBirthDate(
  elevenDigitsWithDDMMYY: string,
  idNumberType: IDNumberType,
): Date | undefined {
  const YY = elevenDigitsWithDDMMYY.slice(4, 6);
  const YY_int = parseInt(YY);
  const ageGroupNumber = parseInt(elevenDigitsWithDDMMYY.slice(6, 9));

  let centuryPrefix = '20';
  if (idNumberType === IDNumberType.DNumber) {
    if (YY_int < 40) {
      centuryPrefix = ageGroupNumber < 200 ? '19' : '20';
    } else if (ageGroupNumber >= 500 && ageGroupNumber < 600) {
      // Skatteetaten's table starts at 1858, though the introduction says 1859.
      if (YY_int < 58) return undefined;
      centuryPrefix = '18';
    } else {
      centuryPrefix = '19';
    }
  } else if (ageGroupNumber >= 0 && ageGroupNumber < 500) {
    centuryPrefix = '19';
  } else if (ageGroupNumber >= 500 && ageGroupNumber < 750 && YY_int >= 54) {
    centuryPrefix = '18';
  } else if (ageGroupNumber >= 900 && ageGroupNumber < 1000 && YY_int >= 40) {
    centuryPrefix = '19';
  }

  const date = calendarDate(elevenDigitsWithDDMMYY, centuryPrefix);
  return date && date.getTime() <= Date.now() ? date : undefined;
}

/** Returns the date for the given century, or undefined if invalid. */
function calendarDate(
  elevenDigitsWithDDMMYY: string,
  centuryPrefix: string,
): Date | undefined {
  const DD = elevenDigitsWithDDMMYY.slice(0, 2);
  const MM = elevenDigitsWithDDMMYY.slice(2, 4);
  const YY = elevenDigitsWithDDMMYY.slice(4, 6);
  const fullYear = `${centuryPrefix}${YY}`;
  const isoStr = [fullYear, MM, DD].join('-') + 'T00:00:00';
  const birthDate = new Date(isoStr);

  if (!isValidDate(birthDate, fullYear, MM, DD)) {
    return undefined;
  }

  return birthDate;
}

// A zero first remainder is valid in both series and cannot identify the series.
function usesExtendedRules(type: IDNumberType, mode: ValidationMode): boolean {
  return (
    mode === 'extended' &&
    (type === IDNumberType.BirthNumber || type === IDNumberType.DNumber)
  );
}

/**
 * @see https://skatteetaten.github.io/folkeregisteret-api-dokumentasjon/nytt-fodselsnummer-fra-2032/
 * @private
 */
export function isValidCheckDigits(
  elevenDigits: string,
  mode: ValidationMode = 'legacy',
): boolean {
  if (!/^\d{11}$/.test(elevenDigits)) return false;
  const digits = elevenDigits.split('').map(Number);
  const remainder = (weights: number[]) =>
    weights.reduce((sum, weight, i) => sum + weight * digits[i], 0) % 11;
  const first = remainder([3, 7, 6, 1, 8, 9, 4, 5, 2, 1]);
  const second = remainder([5, 4, 3, 2, 7, 6, 5, 4, 3, 2, 1]);
  const maxFirst = usesExtendedRules(idNumberType(elevenDigits), mode) ? 3 : 0;
  return first <= maxFirst && second === 0;
}

/**
 * Returns the inferred gender, or `undefined` for invalid IDs, FH numbers
 * and birth numbers or D-numbers checked in extended mode.
 * @param elevenDigits ID number
 */
export function getGender(
  elevenDigits: string,
  mode: ValidationMode = 'legacy',
): Gender | undefined {
  const type = idNumberType(elevenDigits);
  if (
    elevenDigits.length !== 11 ||
    type === IDNumberType.FHNumber ||
    usesExtendedRules(type, mode) ||
    !validateNorwegianIdNumber(elevenDigits, mode)
  ) {
    return undefined;
  }

  return Number(elevenDigits[8]) % 2 === 0 ? Gender.Female : Gender.Male;
}
